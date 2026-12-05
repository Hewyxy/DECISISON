import "./DecisionModal.css";

export default function DecisionModal({ title, description, setTitle, setDescription, onClose, onSubmit }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-decision-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="modal-kicker">NEW ENTRY</span>
            <h2 id="new-decision-title">A decision to make.</h2>
          </div>

          <button
            className="close-button"
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <label htmlFor="decision-title">What are you deciding?</label>
          <input
            id="decision-title"
            type="text"
            placeholder="Should I take the offer?"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            autoFocus
          />

          <label htmlFor="decision-description">
            A little context <span>OPTIONAL</span>
          </label>
          <textarea
            id="decision-description"
            placeholder="What are the options? What matters most?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
          />

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save decision <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

