export default function MemberProfileModal({ profile, posts, onClose }) {
  if (!profile) return null;

  return (
    <div className="profile-modal-overlay" role="dialog" aria-modal="true">
      <div className="profile-modal">
        <button className="modal-close" onClick={onClose} aria-label="Close profile view">
          ×
        </button>
        <div className="profile-modal-header">
          <div className="modal-avatar" aria-hidden="true">
            {profile.initials}
          </div>
          <div>
            <h3>{profile.name}</h3>
            <p>
              {profile.role} · {profile.region}
            </p>
          </div>
        </div>
        <div className="profile-meta-grid">
          <div>
            <label>Phone</label>
            <p>{profile.phone}</p>
          </div>
          <div>
            <label>Email</label>
            <p>{profile.email}</p>
          </div>
        </div>
        <p className="profile-description">{profile.description}</p>
        <div className="profile-posts">
          <h4>Recent posts</h4>
          {posts.length === 0 ? (
            <p className="profile-empty">No updates shared yet.</p>
          ) : (
            posts.map((post) => (
              <article key={post.id}>
                <p className="profile-post-meta">{post.timestamp}</p>
                <p>{post.message}</p>
                <div className="profile-post-tags">
                  {post.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
