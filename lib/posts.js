import "server-only";
import { Pool } from "pg";

const seedPosts = [
  {
    memberId: "elainePark",
    message:
      "Launched a night prayer relay for students preparing for university entrance exams. Please pray for renewed strength.",
    tags: ["Prayer Relay", "Youth"],
    hearts: 32,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    memberId: "samuelOrtiz",
    message:
      "Neighborhood family counseling nights are growing. We welcomed 12 new volunteers from local churches this week.",
    tags: ["Family Care", "Training"],
    hearts: 48,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
  {
    memberId: "annalenaKraus",
    message:
      "Translating children’s discipleship guides into Ukrainian and Polish for refugee centers. Need proofreaders by next month.",
    tags: ["Publishing", "Partnership"],
    hearts: 27,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

const inMemoryStore = {
  posts: [...seedPosts].map((post, index) => ({
    ...post,
    id: index + 1,
    timestamp: post.createdAt,
  })),
  nextId: seedPosts.length + 1,
};

const useDatabase = Boolean(process.env.DATABASE_URL);

let pool;
if (useDatabase) {
  const globalForPool = globalThis.pgPool || {
    pool: null,
  };

  if (!globalForPool.pool) {
    globalForPool.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl:
        process.env.NODE_ENV === "production"
          ? {
              rejectUnauthorized: false,
            }
          : false,
    });
    globalThis.pgPool = globalForPool;
  }

  pool = globalForPool.pool;
}

async function ensureTables() {
  if (!useDatabase) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      member_id TEXT NOT NULL,
      message TEXT NOT NULL,
      tags TEXT[] NOT NULL DEFAULT '{}',
      hearts INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
    );
  `);
}

async function seedDatabaseIfEmpty() {
  if (!useDatabase) return;

  const { rows } = await pool.query("SELECT COUNT(*) FROM posts;");
  const count = Number(rows[0].count);

  if (count === 0) {
    const insertText = `
      INSERT INTO posts (member_id, message, tags, hearts, created_at)
      VALUES ($1, $2, $3, $4, $5);
    `;
    for (const post of seedPosts) {
      await pool.query(insertText, [
        post.memberId,
        post.message,
        post.tags,
        post.hearts,
        post.createdAt,
      ]);
    }
  }
}

function mapRow(row) {
  return {
    id: row.id,
    memberId: row.member_id,
    message: row.message,
    tags: row.tags ?? [],
    hearts: row.hearts,
    createdAt: row.created_at ?? row.createdAt ?? row.timestamp,
  };
}

export async function getPosts() {
  if (!useDatabase) {
    return [...inMemoryStore.posts].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );
  }

  await ensureTables();
  await seedDatabaseIfEmpty();

  const { rows } = await pool.query(
    "SELECT id, member_id, message, tags, hearts, created_at FROM posts ORDER BY created_at DESC;"
  );

  return rows.map(mapRow);
}

export async function createPost({ memberId, message, tags }) {
  if (!memberId || !message) {
    throw new Error("memberId and message are required");
  }

  const cleanTags = tags && tags.length ? tags : ["Update"];

  if (!useDatabase) {
    const newPost = {
      id: inMemoryStore.nextId++,
      memberId,
      message,
      tags: cleanTags,
      hearts: 1,
      createdAt: new Date().toISOString(),
    };
    inMemoryStore.posts.unshift(newPost);
    return newPost;
  }

  await ensureTables();

  const insertText = `
    INSERT INTO posts (member_id, message, tags, hearts)
    VALUES ($1, $2, $3, $4)
    RETURNING id, member_id, message, tags, hearts, created_at;
  `;

  const { rows } = await pool.query(insertText, [
    memberId,
    message,
    cleanTags,
    1,
  ]);

  return mapRow(rows[0]);
}

export async function incrementHearts(postId) {
  if (!postId) {
    throw new Error("postId required");
  }

  if (!useDatabase) {
    const post = inMemoryStore.posts.find((p) => p.id === Number(postId));
    if (post) {
      post.hearts += 1;
      return post;
    }
    throw new Error("Post not found");
  }

  await ensureTables();

  const updateText = `
    UPDATE posts
    SET hearts = hearts + 1
    WHERE id = $1
    RETURNING id, member_id, message, tags, hearts, created_at;
  `;

  const { rows } = await pool.query(updateText, [postId]);

  if (!rows.length) {
    throw new Error("Post not found");
  }

  return mapRow(rows[0]);
}
