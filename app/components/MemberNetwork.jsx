"use client";

import { useEffect, useMemo, useState } from "react";
import MemberProfileModal from "./MemberProfileModal";

const MEMBER_DIRECTORY = {
  elainePark: {
    id: "elainePark",
    name: "Pastor Elaine Park",
    region: "Seoul, South Korea",
    role: "Prayer Relay Strategist",
    phone: "+82 10 5550 1122",
    email: "elaine.park@wca.network",
    description:
      "Elaine convenes Seoul youth pastors for overnight intercession and equips next-gen leaders across Asia Pacific.",
    initials: "EP",
  },
  samuelOrtiz: {
    id: "samuelOrtiz",
    name: "Samuel & Maria Ortiz",
    region: "Asunción, Paraguay",
    role: "Family Care Directors",
    phone: "+595 981 555 230",
    email: "samuel.ortiz@wca.network",
    description:
      "Samuel and Maria mentor couples, launch bilingual counseling nights, and coordinate relief microgrants.",
    initials: "SO",
  },
  annalenaKraus: {
    id: "annalenaKraus",
    name: "Annalena Kraus",
    region: "Berlin, Germany",
    role: "Refugee Resource Coordinator",
    phone: "+49 30 555 9812",
    email: "a.kraus@wca.network",
    description:
      "Annalena runs translation sprints for children’s curriculum and organizes mobile libraries along the corridor.",
    initials: "AK",
  },
  naomiLewis: {
    id: "naomiLewis",
    name: "Dr. Naomi Lewis",
    region: "New York, United States",
    role: "North America Mobilization Lead",
    phone: "+1 (917) 555-1034",
    email: "naomi.lewis@wca.global",
    description:
      "Naomi connects partner churches with innovation labs designing rapid relief pilots and coaching marketplace leaders.",
    initials: "NL",
  },
  tundeAdebayo: {
    id: "tundeAdebayo",
    name: "Rev. Tunde Adebayo",
    region: "Lagos, Nigeria",
    role: "West Africa Prayer Network Lead",
    phone: "+234 802 555 3399",
    email: "tunde.adebayo@wca.global",
    description:
      "Tunde stewards 24/7 intercession chains, youth evangelism caravans, and marketplace chaplaincy teams.",
    initials: "TA",
  },
  luciaRomano: {
    id: "luciaRomano",
    name: "Sr. Lucia Romano",
    region: "Rome, Italy",
    role: "Mediterranean Mercy Lead",
    phone: "+39 06 555 7712",
    email: "lucia.romano@wca.global",
    description:
      "Lucia hosts hospitality homes and medical brigades for families arriving by sea, partnering with Italian dioceses.",
    initials: "LR",
  },
};

const CODE_ASSIGNMENTS = {
  WCA2024: "naomiLewis",
  WCAHOPE: "tundeAdebayo",
  MISSION25: "luciaRomano",
};

function getInitials(name = "") {
  return name
    .split(" ")
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function MemberNetwork() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [postError, setPostError] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [posts, setPosts] = useState([]);
  const [composer, setComposer] = useState({ message: "", tags: "" });
  const [profileModalId, setProfileModalId] = useState(null);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [networkError, setNetworkError] = useState("");

  const featuredCode = useMemo(() => Object.keys(CODE_ASSIGNMENTS)[0], []);
  const activeProfile = activeProfileId ? MEMBER_DIRECTORY[activeProfileId] : null;
  const selectedProfile = profileModalId ? MEMBER_DIRECTORY[profileModalId] : null;
  const selectedProfilePosts = profileModalId
    ? posts.filter((post) => post.memberId === profileModalId)
    : [];

  useEffect(() => {
    async function loadPosts() {
      setIsLoadingPosts(true);
      setNetworkError("");
      try {
        const response = await fetch("/api/posts");
        if (!response.ok) {
          throw new Error("Failed to load posts");
        }
        const data = await response.json();
        setPosts(data.posts ?? []);
      } catch (err) {
        console.error(err);
        setNetworkError("Unable to load posts. Please try again later.");
      } finally {
        setIsLoadingPosts(false);
      }
    }

    loadPosts();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();

    if (!normalized) {
      setError("Enter the personal access code we sent to you.");
      return;
    }

    const memberId = CODE_ASSIGNMENTS[normalized];

    if (memberId && MEMBER_DIRECTORY[memberId]) {
      setActiveProfileId(memberId);
      setIsAuthed(true);
      setError("");
      setPostError("");
    } else {
      setError("Code not recognized. Contact your regional coordinator.");
    }
  }

  async function handlePostSubmit(e) {
    e.preventDefault();

    if (!composer.message.trim()) {
      setPostError("Share what God is doing where you serve before posting.");
      return;
    }

    if (!activeProfileId) {
      setPostError("Your profile is missing. Please re-enter your access code.");
      return;
    }

    const tags = composer.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: activeProfileId,
          message: composer.message.trim(),
          tags,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to publish post");
      }

      const data = await response.json();
      setPosts((prev) => [data.post, ...prev]);
      setComposer({ message: "", tags: "" });
      setPostError("");
    } catch (err) {
      console.error(err);
      setPostError("Unable to publish right now. Please try again.");
    }
  }

  async function addHeart(id) {
    try {
      const response = await fetch(`/api/posts/${id}/amen`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to update");
      }
      const data = await response.json();
      setPosts((prev) =>
        prev.map((post) => (post.id === id ? data.post : post))
      );
    } catch (err) {
      console.error(err);
      setNetworkError("We could not send your amen. Please retry.");
    }
  }

  function openProfile(memberId) {
    setProfileModalId(memberId);
  }

  function getProfileForPost(post) {
    const profile = MEMBER_DIRECTORY[post.memberId];
    if (profile) return profile;

    const fallbackName = post.name ?? "WCA Member";
    return {
      id: post.memberId,
      name: fallbackName,
      region: post.region ?? "Global",
      role: "Network Member",
      phone: "—",
      email: "—",
      description: "",
      initials: post.avatar ?? getInitials(fallbackName),
    };
  }

  function formatTimestamp(post) {
    if (post.timestamp) {
      return post.timestamp;
    }
    if (post.createdAt) {
      try {
        return new Date(post.createdAt).toLocaleString();
      } catch (err) {
        return "Just now";
      }
    }
    return "Just now";
  }

  return (
    <>
      <section className="network-card">
        <div className="network-header">
          <h2>The WCA Network</h2>
          <p>
            Invite-only space for pastors, missionaries, and partners to share updates, pray
            together, and mobilize resources across continents.
          </p>
        </div>

        {!isAuthed ? (
          <form className="code-form" onSubmit={handleSubmit}>
            <label htmlFor="access-code">Enter your access code</label>
            <div className="code-input-row">
              <input
                id="access-code"
                type="text"
                placeholder="e.g. WCA2024"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                autoComplete="off"
              />
              <button type="submit">Unlock Network</button>
            </div>
            <p className="code-hint">
              Each member receives a unique code from HQ · sample: <strong>{featuredCode}</strong>
            </p>
            {error && <p className="code-error">{error}</p>}
          </form>
        ) : (
          <div className="network-feed">
            <div className="feed-top">
              <div>
                <h3>Welcome back, {activeProfile?.name ?? "member"}</h3>
                <p>Post testimonies, prayer requests, and resource needs.</p>
              </div>
              <span className="profile-pill">{activeProfile?.region}</span>
            </div>

            <form className="composer-card" onSubmit={handlePostSubmit}>
              <label htmlFor="update-message">Share an update</label>
              <textarea
                id="update-message"
                rows={4}
                placeholder="Tell the network what’s happening on the ground..."
                value={composer.message}
                onChange={(event) =>
                  setComposer((prev) => ({ ...prev, message: event.target.value }))
                }
              />
              <label htmlFor="update-tags">Add tags (comma separated)</label>
              <input
                id="update-tags"
                type="text"
                placeholder="e.g. Prayer, Youth, Relief"
                value={composer.tags}
                onChange={(event) =>
                  setComposer((prev) => ({ ...prev, tags: event.target.value }))
                }
              />
              <div className="composer-actions">
                <button type="submit">Publish to Network</button>
                <p>You post as: {activeProfile?.name}</p>
              </div>
              {postError && <p className="code-error">{postError}</p>}
            </form>

            {networkError && <p className="code-error">{networkError}</p>}

            {isLoadingPosts ? (
              <p className="feed-status">Loading latest testimonies...</p>
            ) : posts.length === 0 ? (
              <p className="feed-status">No posts yet. Start the conversation!</p>
            ) : (
              <div className="feed-grid">
                {posts.map((post) => {
                  const profile = getProfileForPost(post);
                  return (
                    <article key={post.id} className="feed-card">
                      <div className="card-head">
                        <button
                          type="button"
                          className="avatar profile-link"
                          onClick={() => openProfile(profile.id)}
                          aria-label={`Open ${profile.name}'s profile`}
                        >
                          {profile.initials}
                        </button>
                        <div>
                          <h4>
                            <button
                              type="button"
                              className="profile-link"
                              onClick={() => openProfile(profile.id)}
                            >
                              {profile.name}
                            </button>
                          </h4>
                          <p>
                            {profile.region} ·{" "}
                            <span className="timestamp">
                              {formatTimestamp(post)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <p className="card-message">{post.message}</p>
                      <div className="card-tags">
                        {post.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="heart-btn"
                        onClick={() => addHeart(post.id)}
                        aria-label={`Send an amen to ${profile.name}'s update`}
                      >
                        <span>🙏 Amen</span>
                        <strong>{post.hearts}</strong>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {selectedProfile && (
        <MemberProfileModal
          profile={selectedProfile}
          posts={selectedProfilePosts}
          onClose={() => setProfileModalId(null)}
        />
      )}
    </>
  );
}
