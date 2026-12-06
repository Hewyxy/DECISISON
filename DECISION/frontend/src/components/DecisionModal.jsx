
import "./DecisionModal.css";

export default function DecisionModal({
  title,
  description,
  setTitle,
  setDescription,
  options,
  setOptions,
  onClose,
  onSubmit,
  isEditing,
  isAnalyzing,
  error,
}) {
  function updateOption(index, value) {
    setOptions((previous) =>
      previous.map((option, i) => (i === index ? value : option)),
    );
  }

  function addOption() {
    if (options.length < 4) {
      setOptions((previous) => [...previous, ""]);
    }
  }

  function removeOption(index) {
    if (options.length > 2) {
      setOptions((previous) =>
        previous.filter((_, i) => i !== index),
      );
    }
  }

  return (
    <div className="modal-overlay" onClick={isAnalyzing ? undefined : onClose}>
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
            <h2 id="new-decision-title">
              {isEditing ? "Refine your decision." : "A decision to make."}
            </h2>
          </div>

          <button
            className="close-button"
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            disabled={isAnalyzing}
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
            disabled={isAnalyzing}
          />

          <label htmlFor="decision-description">
            A little context <span>OPTIONAL</span>
          </label>
          <textarea
            id="decision-description"
            placeholder="What matters most to you? What should be considered?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            disabled={isAnalyzing}
          />

          <div className="options-heading">
            <label>
              What are your options? <span>OPTIONAL</span>
            </label>
            <span>{options.filter((option) => option.trim()).length}/4</span>
          </div>

          <div className="decision-options">
            {options.map((option, index) => (
              <div className="decision-option-input" key={index}>
                <span>{String(index + 1).padStart(2, "0")}</span>

                <input
                  type="text"
                  placeholder={
                    index === 0
                      ? "Accept the offer"
                      : index === 1
                        ? "Decline the offer"
                        : "Another possibility..."
                  }
                  value={option}
                  onChange={(event) =>
                    updateOption(index, event.target.value)
                  }
                  disabled={isAnalyzing}
                  aria-label={`Option ${index + 1}`}
                />

                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    disabled={isAnalyzing}
                    aria-label={`Remove option ${index + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {options.length < 4 && (
            <button
              type="button"
              className="add-option-button"
              onClick={addOption}
              disabled={isAnalyzing}
            >
              + Add another option
            </button>
          )}

          <p className="options-hint">
            Add up to four options to include them in the analysis, or leave
            them blank.
          </p>

          {error && <p className="modal-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
              disabled={isAnalyzing}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={isAnalyzing}
            >
              {isAnalyzing
                ? "Please wait..."
                : isEditing
                  ? "Save changes"
                  : "Save decision"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
