import "./ClarificationModal.css";

export default function ClarificationModal({
  clarification,
  answers,
  setAnswers,
  onSubmit,
  onClose,
  isAnalyzing,
  error,
}) {
  return (
    <div
      className="clarification-overlay"
      onClick={isAnalyzing ? undefined : onClose}
    >
      <section
        className="clarification-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="clarification-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="clarification-header">
          <div>
            <span className="section-kicker">BEFORE WE ANALYZE</span>
            <h2 id="clarification-title">Let's understand your situation.</h2>
            <p>{clarification.introduction}</p>
          </div>

          <button
            type="button"
            className="clarification-close"
            onClick={onClose}
            disabled={isAnalyzing}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="clarification-questions">
            {clarification.questions.map((item, index) => (
              <div className="clarification-question" key={item.id}>
                <span className="clarification-question-number">
                  QUESTION {String(index + 1).padStart(2, "0")}
                </span>

                <h3>{item.question}</h3>

                <p>{item.reason}</p>

                <textarea
                  value={answers[item.id] || ""}
                  onChange={(event) =>
                    setAnswers((previous) => ({
                      ...previous,
                      [item.id]: event.target.value,
                    }))
                  }
                  placeholder="Your answer (optional)..."
                  rows={3}
                  disabled={isAnalyzing}
                />
              </div>
            ))}
          </div>

          <p className="clarification-hint">
            You can leave any question unanswered. DECISION will treat missing
            information as unknown rather than making assumptions.
          </p>

          {error && <p className="clarification-error">{error}</p>}

          <div className="clarification-actions">
            <button
              type="button"
              className="clarification-back-button"
              onClick={onClose}
              disabled={isAnalyzing}
            >
              Back
            </button>

            <button
              type="submit"
              className="clarification-submit-button"
              disabled={isAnalyzing}
            >
              {isAnalyzing ? "Analyzing..." : "Analyze my decision"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}