import "./Overview.css";

export default function Overview({
  decisions,
  isLoading,
  error,
  onRetry,
  onCreate,
  onSelectDecision,
  onDeleteDecision,
  onEditDecision,
}) {
  const countLabel =
    decisions.length === 1
      ? "decision in your workspace"
      : "decisions in your workspace";
  const completedCount = decisions.filter(
    (decision) => decision.status === "completed",
  ).length;

  const inProgressCount = decisions.length - completedCount;
  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          YOUR DECISION SPACE
        </div>

        <h1>
          Make room for
          <br />
          <em>clear thinking.</em>
        </h1>

        <p className="welcome-description">
          A quiet place to work through what matters and keep track of the
          choices ahead.
        </p>

        <button className="primary-button" type="button" onClick={onCreate}>
          <span aria-hidden="true">＋</span> New decision
        </button>

        <div className="welcome-index" aria-hidden="true">
          01 <i /> OVERVIEW
        </div>
      </section>

      {!isLoading && !error && (
      <section className="overview-stats" aria-label="Decision counts">
        <div className="stat-total">
          <span className="stat-label">All decisions</span>
          <strong>{String(decisions.length).padStart(2, "0")}</strong>
          <span className="stat-caption">{countLabel}</span>
        </div>

        <div className="stat-pair">
          <div className="stat-item">
            <span className="stat-label">
              <i className="stat-dot open-dot" />
              In progress
            </span>
            <strong>{inProgressCount}</strong>
          </div>

          <div className="stat-item">
            <span className="stat-label">
              <i className="stat-dot settled-dot" />
              Completed
            </span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </section>
      )}

      <section className="decisions-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR WORKSPACE</span>
            <h2>Recent decisions</h2>
          </div>

          <span className="decision-count">
            {isLoading
              ? "LOADING"
              : error
                ? "UNAVAILABLE"
                : `${String(decisions.length).padStart(2, "0")} ENTRIES`}
          </span>
        </div>

        {isLoading ? (
          <div className="decision-load-state" role="status">
            Loading your saved decisions…
          </div>
        ) : error ? (
          <div className="decision-load-state decision-load-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={onRetry}>
              Retry loading decisions
            </button>
          </div>
        ) : decisions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-mark" aria-hidden="true">
              ↘
            </span>
            <div>
              <h3>Nothing on the table yet.</h3>
              <p>
                Start with a choice you’ve been turning over. You can add
                context as you go.
              </p>
            </div>
            <button className="text-button" type="button" onClick={onCreate}>
              Create your first decision <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <div className="decision-list">
            {decisions.map((decision, index) => (
              <article
                className="decision-card"
                key={decision.id}
                onClick={() => onSelectDecision(decision)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectDecision(decision);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <span className="decision-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="decision-card-content">
                  <h3>{decision.title}</h3>
                  <p>{decision.description || "No notes added"}</p>
                </div>

                <div className="decision-card-meta">
                  <span
                    className={`open-badge ${
                      decision.status === "completed" ? "completed-badge" : ""
                    }`}
                  >
                    <i
                      className={`stat-dot ${
                        decision.status === "completed"
                          ? "settled-dot"
                          : "open-dot"
                      }`}
                    />
                    {decision.status === "completed"
                      ? "Completed"
                      : "In progress"}
                  </span>
                  <time>
                    {new Date(decision.createdAt).toLocaleDateString()}
                  </time>
                  <button
                    className="delete-button"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteDecision(decision.id);
                    }}
                    aria-label={`Delete ${decision.title}`}
                  >
                    Delete
                  </button>
                  <button
                    className="edit-button"
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onEditDecision(decision);
                    }}
                  >
                    Edit
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="dashboard-footer">
        <span>
          DECISION <i>©</i> 2026
        </span>
        <span>Private by design · Stored in this browser</span>
      </footer>
    </div>
  );
}
