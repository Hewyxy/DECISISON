import "./Topbar.css";

export default function Topbar({ status }) {
  const label =
    status === "connected"
      ? "Local API connected"
      : status === "checking"
        ? "Connecting to local API"
        : "Local API unavailable";

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span>
        <b aria-hidden="true">/</b>
        Overview
      </div>

      <div className={`connection-status ${status}`} role="status">
        <span className="status-dot" aria-hidden="true" />
        {label}
      </div>
    </header>
  );
}

