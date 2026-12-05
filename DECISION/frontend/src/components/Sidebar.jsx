import "./Sidebar.css";

const pages = [
  { icon: "⌂", label: "Overview", id: "overview" },
  { icon: "▤", label: "My decisions", id: "decisions" },
  { icon: "↗", label: "Insights", id: "insights" },
];

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <button
        className="brand"
        type="button"
        onClick={() => onNavigate("overview")}
        aria-label="Decision home"
      >
        <img
          className="brand-logo"
          src="/decision-logo.png"
          alt="Decision"
        />
      </button>

      <div className="sidebar-section">
        <p className="sidebar-label">Workspace</p>

        <nav aria-label="Main navigation">
          {pages.map((page) => {
            const isActive = activePage === page.id;

            return (
              <button
                className={`nav-item ${isActive ? "active" : ""}`}
                type="button"
                aria-current={isActive ? "page" : undefined}
                key={page.id}
                onClick={() => onNavigate(page.id)}
              >
                <span className="nav-icon" aria-hidden="true">
                  {page.icon}
                </span>

                <span className="nav-label">{page.label}</span>

                {isActive && (
                  <span className="nav-indicator" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="user-avatar" aria-hidden="true">Y</div>

        <div className="user-info">
          <strong>My workspace</strong>
          <span>Saved in this browser</span>
        </div>

        <span className="workspace-menu" aria-hidden="true">···</span>
      </div>
    </aside>
  );
}