import "./Topbar.css";

export default function Topbar({ status, section = "Overview" }) {
  const label =
    status === "connected"
      ? "Local API connected"
      : status === "checking"
        ? "Connecting to local API"
        : "Local API unavailable";
  const onOverview = section === "Overview";

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span>
        <b aria-hidden="true">/</b>
        {onOverview ? (
          <span className="current">Overview</span>
        ) : (
          <>
            <span>Overview</span>
            <b aria-hidden="true">/</b>
            <span className="current">{section}</span>
          </>
        )}
      </div>

      <div className={`connection-status ${status}`} role="status">
        <span className="status-dot" aria-hidden="true" />
        {label}
      </div>
    </header>
  );
}

