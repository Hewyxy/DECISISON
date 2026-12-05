import "./Sidebar.css";

const pages = [
  { icon: "⌂", label: "Overview", active: true },
  { icon: "▤", label: "My decisions" },
  { icon: "↗", label: "Insights" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="Decision home">
        <img className="brand-logo" src="/decision-logo.png" alt="Decision" />
      </a>
      <div className="sidebar-section">
        <p className="sidebar-label">Workspace</p>
        <nav aria-label="Main navigation">
          {pages.map((page) => (
            <button
              className={`nav-item ${page.active ? "active" : ""}`}
              type="button"
              disabled={!page.active}
              aria-current={page.active ? "page" : undefined}
              key={page.label}
            >
              <span className="nav-icon" aria-hidden="true">
                {page.icon}
              </span>
              <span className="nav-label">{page.label}</span>
              {page.active && (
                <span className="nav-indicator" aria-hidden="true" />
              )}
            </button>
          ))}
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

