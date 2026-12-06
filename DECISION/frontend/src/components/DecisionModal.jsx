
import "./DecisionModal.css";
import { useEffect, useRef, useState } from "react";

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
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const SpeechRecognition =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  function stopRecognition() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
  }

  function closeModal() {
    stopRecognition();
    onClose();
  }

  useEffect(() => () => recognitionRef.current?.abort(), []);

  function toggleRecognition() {
    if (isListening) {
      stopRecognition();
      return;
    }
    if (!SpeechRecognition) {
      setVoiceError("Speech recognition is not supported in this browser.");
      return;
    }

    setVoiceError("");
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const spokenText = Array.from(event.results)
        .slice(event.resultIndex)
        .filter((result) => result.isFinal)
        .map((result) => result[0].transcript.trim())
        .filter(Boolean)
        .join(" ");
      if (spokenText) {
        setDescription((current) => `${current}${current && !/\s$/.test(current) ? " " : ""}${spokenText}`);
      }
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceError("Microphone access was denied. Allow microphone access to dictate.");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setVoiceError("Speech recognition stopped. Please try again.");
      }
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setVoiceError("Could not start speech recognition. Please try again.");
    }
  }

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
    <div className="modal-overlay" onClick={isAnalyzing ? undefined : closeModal}>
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
            onClick={closeModal}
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
          <div className="description-input-wrap">
            <textarea
              id="decision-description"
              placeholder="What matters most to you? What should be considered?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              disabled={isAnalyzing}
            />
            <button
              type="button"
              className={`voice-input-button${isListening ? " is-listening" : ""}`}
              onClick={toggleRecognition}
              disabled={isAnalyzing}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              aria-pressed={isListening}
              title={!SpeechRecognition ? "Speech recognition is not supported" : undefined}
            >
              <span aria-hidden="true">🎙</span>
              {isListening ? "Stop" : "Speak"}
            </button>
          </div>
          {isListening && <p className="voice-input-status"><span /> Listening...</p>}
          {voiceError && <p className="voice-input-error" role="status">{voiceError}</p>}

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
              onClick={closeModal}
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
