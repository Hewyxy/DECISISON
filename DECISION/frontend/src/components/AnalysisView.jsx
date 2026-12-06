import { useCallback, useEffect, useRef, useState } from "react";
import "./AnalysisView.css";
import Simulator from "./Simulator.jsx";
import { API_BASE_URL } from "../config/api.js";

export default function AnalysisView({
  decision,
  onBack,
  onDecisionUpdate,
  autoPlayAnalysisSignal,
  onAutoPlayAnalysisConsumed,
}) {
  const { analysis } = decision;
  const analysisStale = Boolean(decision.analysis_stale);
  const [activeTab, setActiveTab] = useState("summary");

  const [status, setStatus] = useState(decision.status || "in_progress");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  const [challenge, setChallenge] = useState(null);
  const [isChallenging, setIsChallenging] = useState(false);
  const [challengeError, setChallengeError] = useState("");

  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const waitForAudioReadyRef = useRef(false);

  const [recommendation, setRecommendation] = useState(
    decision.recommendation || null,
  );
  const [isGeneratingRecommendation, setIsGeneratingRecommendation] =
    useState(false);
  const [recommendationError, setRecommendationError] = useState("");

  const clarification = decision.clarification;
  const [comparison, setComparison] = useState(
    decision.comparison || null,
  );
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonError, setComparisonError] = useState("");

  useEffect(() => {
    setChallenge(decision.challenge || null);
    setChallengeError("");
    setIsChallenging(false);
    setStatus(decision.status || "in_progress");
    setStatusError("");
    setRecommendation(decision.recommendation || null);
    setRecommendationError("");
    setIsGeneratingRecommendation(false);
    setComparison(decision.comparison || null);
    setComparisonError("");
    setIsComparing(false);
  }, [
    decision.id,
    decision.challenge,
    decision.comparison,
    decision.recommendation,
    decision.status,
  ]);

  useEffect(() => {
    if (!audioUrl || !audioRef.current) return;

    const audio = audioRef.current;
    const playAudio = () => {
      audio.play().catch((error) => {
        console.log("Browser blocked automatic audio playback:", error);
      });
    };

    if (waitForAudioReadyRef.current) {
      waitForAudioReadyRef.current = false;
      if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
        playAudio();
      } else {
        audio.addEventListener("canplay", playAudio, { once: true });
        audio.load();
        return () => audio.removeEventListener("canplay", playAudio);
      }
    } else {
      playAudio();
    }
  }, [audioUrl]);

  const handleSpeakText = useCallback(
    async (text, { waitForAudioReady = false } = {}) => {
      if (!text) return;
      audioRef.current?.pause();

      try {
        setIsGeneratingAudio(true);
        setAudioError("");

        const response = await fetch(
          `${API_BASE_URL}/api/elevenlabs/speak`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ text }),
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Audio generation failed.");
        }

        const audioBlob = await response.blob();
        if (!audioBlob.size) throw new Error("Audio generation returned no audio.");
        const newAudioUrl = URL.createObjectURL(audioBlob);

        waitForAudioReadyRef.current = waitForAudioReady;
        setAudioUrl((previousUrl) => {
          if (previousUrl) URL.revokeObjectURL(previousUrl);
          return newAudioUrl;
        });
        return true;
      } catch (error) {
        console.error("ElevenLabs error:", error);
        setAudioError(error.message || "Could not generate audio.");
        return false;
      } finally {
        setIsGeneratingAudio(false);
      }
    },
    [],
  );

  const handledAutoPlayTokenRef = useRef(null);

  useEffect(() => {
    const summary = decision.analysis?.summary;
    const signal = autoPlayAnalysisSignal;

    if (
      !summary ||
      decision.analysis_stale ||
      signal?.decisionId !== decision.id ||
      handledAutoPlayTokenRef.current === signal.token
    ) {
      return;
    }

    handledAutoPlayTokenRef.current = signal.token;
    onAutoPlayAnalysisConsumed?.(signal.token);

    const speechText = `
    Alright, I've finished analyzing your decision.

    Let's start with a quick summary.

    ${summary}

    Let's take a closer look at the details.
  `;

    handleSpeakText(speechText);
  }, [
    autoPlayAnalysisSignal,
    decision.id,
    decision.analysis?.summary,
    decision.analysis_stale,
    handleSpeakText,
    onAutoPlayAnalysisConsumed,
  ]);

  async function handleListenToRecommendation(
    recommendationToSpeak = recommendation,
    options,
  ) {
    if (!recommendationToSpeak) return;

    const speechText = `
    Alright, let's take a look at your decision.

    After considering the information you've provided, here's what I would suggest.

    ${recommendationToSpeak.recommendedOption}.

    Here's why I think this could be the right direction.
    ${recommendationToSpeak.rationale}

    Of course, this isn't a final answer. There may be things we haven't considered yet.

    Ultimately, the decision is yours. I'm here to help you think it through.
  `;

    return handleSpeakText(speechText, options);
  }
  async function handleGenerateRecommendation() {
    setIsGeneratingRecommendation(true);
    setRecommendationError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/gemini/recommend`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: decision.title,
            description: decision.description,
            analysis: decision.analysis,
            clarification: decision.clarification,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to generate recommendation.");
      }

      const saveResponse = await fetch(
        `${API_BASE_URL}/api/decisions/${decision.id}/recommendation`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            recommendation: data.recommendation,
          }),
        },
      );

      const savedData = await saveResponse.json();

      if (!saveResponse.ok || !savedData.success) {
        throw new Error(savedData.error || "Failed to save recommendation.");
      }

      setRecommendation(savedData.decision.recommendation);
      onDecisionUpdate?.(savedData.decision);
      await handleListenToRecommendation(savedData.decision.recommendation, {
        waitForAudioReady: true,
      });
    } catch (error) {
      console.error("Recommendation failed:", error);
      setRecommendationError(error.message);
    } finally {
      setIsGeneratingRecommendation(false);
    }
  }

  async function handleChallenge() {
    setIsChallenging(true);
    setChallengeError("");
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/gemini/challenge`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: decision.title,
            description: decision.description,
            analysis,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to challenge decision.");
      }

      const saveResponse = await fetch(
        `${API_BASE_URL}/api/decisions/${decision.id}/challenge`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            challenge: data.challenge,
          }),
        },
      );

      const savedData = await saveResponse.json();

      if (!saveResponse.ok || !savedData.success) {
        throw new Error(savedData.error || "Failed to save challenge.");
      }

      setChallenge(savedData.challenge);
    } catch (error) {
      console.error("Challenge failed:", error);
      setChallengeError(error.message);
    } finally {
      setIsChallenging(false);
    }
  }

  async function handleCompareOptions() {
    setIsComparing(true);
    setComparisonError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/gemini/compare`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: decision.title,
            description: decision.description,
            options: decision.options,
            analysis: decision.analysis,
            clarification: decision.clarification,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to compare options.");
      }

      const saveResponse = await fetch(
        `${API_BASE_URL}/api/decisions/${decision.id}/comparison`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            comparison: data.comparison,
          }),
        },
      );

      const savedData = await saveResponse.json();

      if (!saveResponse.ok || !savedData.success) {
        throw new Error(savedData.error || "Failed to save comparison.");
      }

      setComparison(savedData.decision.comparison);
      onDecisionUpdate?.(savedData.decision);
    } catch (error) {
      console.error("Comparison failed:", error);
      setComparisonError(error.message);
    } finally {
      setIsComparing(false);
    }
  }

  async function handleStatusChange() {
    const newStatus = status === "completed" ? "in_progress" : "completed";

    setIsUpdatingStatus(true);
    setStatusError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/decisions/${decision.id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update decision status.");
      }

      setStatus(data.decision.status);
      onDecisionUpdate?.(data.decision);
    } catch (error) {
      console.error("Status update failed:", error);
      setStatusError(error.message);
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  return (
    <div className="analysis-page">
      <button className="analysis-back-button" onClick={onBack}>
        ← Back to overview
      </button>

      <header className="analysis-header">
        <span className="section-kicker">DECISION ANALYSIS</span>
        <h1>{decision.title}</h1>
        <p>{decision.description || "No additional context provided."}</p>
      </header>

      <section className="decision-status-section">
        <div className="decision-status-info">
          <span className="section-kicker">DECISION STATUS</span>

          <span className={`decision-status-badge ${status}`}>
            <span className="status-dot" />
            {status === "completed" ? "Completed" : "In progress"}
          </span>

          <p>
            {status === "completed"
              ? "This decision has been marked as completed."
              : "You are still working through this decision."}
          </p>
        </div>

        <button
          type="button"
          className={`decision-status-button ${status === "completed" ? "reopen" : ""}`}
          onClick={handleStatusChange}
          disabled={isUpdatingStatus}
        >
          {isUpdatingStatus
            ? "Updating..."
            : status === "completed"
              ? "↻ Reopen decision"
              : "✓ Complete decision"}
        </button>

        {statusError && <p className="status-error">{statusError}</p>}
      </section>

      <nav className="analysis-tabs" aria-label="Decision sections">
        {[
          ["summary", "Summary"],
          ["compare", "Compare"],
          ["recommendation", "Recommendation"],
          ["challenge", "Challenge"],
          ["simulator", "Simulator"],
        ]
          .filter(([id]) => !analysisStale || id === "simulator")
          .map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? "active" : ""}
            aria-current={activeTab === id ? "page" : undefined}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
          ))}
      </nav>

      {analysisStale && activeTab !== "simulator" && (
        <section className="analysis-stale-notice" role="status">
          <span className="section-kicker">ANALYSIS NEEDS REFRESHING</span>
          <h2>Your decision has changed.</h2>
          <p>
            Previous AI analysis, clarification answers, comparisons,
            recommendations and challenges were cleared because they were
            based on the earlier decision details. To analyze the updated
            details, create a new decision. Your What If Simulator data is
            still available.
          </p>
        </section>
      )}

      {!analysisStale && activeTab === "summary" && (
        <>
          {/* Original context and clarification answers */}
          <details className="context-details">
            <summary>View original context and answers</summary>
            <section className="context-section">
              <span className="section-kicker">BEHIND THE DECISION</span>
              <h2>Your Context</h2>
              <p className="context-description">
                The information you provided before the analysis.
              </p>

              <div className="context-original">
                <span className="context-label">ORIGINAL DESCRIPTION</span>
                <p>
                  {decision.description ||
                    "No additional context was provided."}
                </p>
              </div>

              {clarification?.questions?.length > 0 ? (
                <div className="context-questions">
                  <h3>Clarification answers</h3>

                  {clarification.questions.map((item, index) => (
                    <article
                      className="context-question"
                      key={item.id || index}
                    >
                      <span className="context-question-number">
                        QUESTION {String(index + 1).padStart(2, "0")}
                      </span>

                      <h4>{item.question}</h4>

                      {item.reason && (
                        <p className="context-reason">{item.reason}</p>
                      )}

                      <div className="context-answer">
                        <span>YOUR ANSWER</span>
                        <p>{item.answer?.trim() || "Not answered"}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="context-empty">
                  No clarification questions were recorded for this decision.
                </p>
              )}
            </section>
          </details>

          <section className="analysis-summary">
            <span className="section-kicker">THE BIG PICTURE</span>
            <h2>Decision summary</h2>
            <p>{analysis.summary}</p>
          </section>

          <div className="analysis-grid">
            <section className="analysis-card">
              <span className="section-kicker">01 / KEY FACTORS</span>
              <h2>What matters</h2>
              {analysis.factors.length > 0 ? (
                <ul>
                  {analysis.factors.map((factor, index) => (
                    <li key={index}>{factor}</li>
                  ))}
                </ul>
              ) : (
                <p>No factors identified.</p>
              )}
            </section>

            <section className="analysis-card">
              <span className="section-kicker">02 / POTENTIAL RISKS</span>
              <h2>What could go wrong</h2>
              {analysis.risks.length > 0 ? (
                <ul>
                  {analysis.risks.map((risk, index) => (
                    <li key={index}>{risk}</li>
                  ))}
                </ul>
              ) : (
                <p>No risks identified.</p>
              )}
            </section>

            <section className="analysis-card">
              <span className="section-kicker">03 / UNKNOWN VARIABLES</span>
              <h2>What we don't know</h2>
              {analysis.missingInformation.length > 0 ? (
                <ul>
                  {analysis.missingInformation.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>No missing information identified.</p>
              )}
            </section>

            <section className="analysis-card">
              <span className="section-kicker">04 / CLARIFICATION</span>
              <h2>Questions to consider</h2>
              {analysis.questions.length > 0 ? (
                <ul>
                  {analysis.questions.map((question, index) => (
                    <li key={index}>{question}</li>
                  ))}
                </ul>
              ) : (
                <p>No additional questions.</p>
              )}
            </section>
          </div>

          <section className="analysis-next-step">
            <span className="section-kicker">YOUR NEXT MOVE</span>
            <h2>One practical next step</h2>
            <p>{analysis.nextStep}</p>
          </section>
        </>
      )}

      {!analysisStale && activeTab === "recommendation" && (
        <section className="recommendation-section">
          <span className="section-kicker">AI DECISION INTELLIGENCE</span>
          <h2>AI Recommendation</h2>

          <p className="recommendation-intro">
            Based on your situation, DECISION evaluates the available
            information and suggests a reasonable course of action.
          </p>

          {!recommendation && (
            <button
              className="recommendation-button"
              type="button"
              onClick={handleGenerateRecommendation}
              disabled={isGeneratingRecommendation}
            >
              {isGeneratingRecommendation
                ? "Evaluating your decision..."
                : "Generate Recommendation →"}
            </button>
          )}

          {recommendationError && (
            <p className="recommendation-error">{recommendationError}</p>
          )}

          {isGeneratingRecommendation && (
            <p className="recommendation-loading" role="status" aria-live="polite">
              {isGeneratingAudio
                ? "Loading your voice-over..."
                : "Evaluating your options, trade-offs and available information..."}
            </p>
          )}

          {recommendation && !isGeneratingRecommendation && (
            <div className="recommendation-results">
              <div className="recommendation-main">
                <span className="section-kicker">RECOMMENDED OPTION</span>
                <h3>{recommendation.recommendedOption}</h3>
                <p>{recommendation.rationale}</p>
              </div>

              <div className="recommendation-confidence">
                <div>
                  <span className="section-kicker">CONFIDENCE LEVEL</span>
                  <h3>{recommendation.confidence}</h3>
                </div>
                <p>{recommendation.confidenceReason}</p>
              </div>

              <div className="recommendation-grid">
                <div className="recommendation-card">
                  <span className="section-kicker">COUNTERARGUMENTS</span>
                  <h3>Why this might be wrong</h3>
                  {recommendation.counterarguments?.length > 0 ? (
                    <ul>
                      {recommendation.counterarguments.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No counterarguments identified.</p>
                  )}
                </div>

                <div className="recommendation-card">
                  <span className="section-kicker">
                    WHAT COULD CHANGE THE RESULT
                  </span>
                  <h3>What might change our mind</h3>
                  {recommendation.whatCouldChangeRecommendation?.length > 0 ? (
                    <ul>
                      {recommendation.whatCouldChangeRecommendation.map(
                        (item, index) => (
                          <li key={index}>{item}</li>
                        ),
                      )}
                    </ul>
                  ) : (
                    <p>No additional factors identified.</p>
                  )}
                </div>

                <div className="recommendation-card">
                  <span className="section-kicker">MISSING INFORMATION</span>
                  <h3>What we still need to know</h3>
                  {recommendation.missingInformation?.length > 0 ? (
                    <ul>
                      {recommendation.missingInformation.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No major missing information identified.</p>
                  )}
                </div>
              </div>

              <button
                className="recommendation-button secondary"
                type="button"
                onClick={handleGenerateRecommendation}
                disabled={isGeneratingRecommendation}
              >
                {isGeneratingRecommendation
                  ? "Generating..."
                  : "Regenerate Recommendation ↻"}
              </button>
            </div>
          )}

          <div className="recommendation-audio">
            {recommendation && (
              <button
                type="button"
                onClick={() => handleListenToRecommendation()}
                disabled={isGeneratingAudio}
              >
                {isGeneratingAudio ? "Preparing audio..." : "Listen to recommendation"}
              </button>
            )}
            {audioError && (
              <p className="recommendation-audio-error">{audioError}</p>
            )}
          </div>
        </section>
      )}
      {!analysisStale && activeTab === "challenge" && (
        <section className="challenge-section">
          <span className="section-kicker">CHALLENGE YOUR THINKING</span>
          <h2>What if you're missing something?</h2>
          <p>
            Let DECISION challenge your assumptions, uncover blind spots and
            explore arguments against your current direction.
          </p>

          {!challenge && (
            <button
              className="challenge-button"
              onClick={handleChallenge}
              disabled={isChallenging}
            >
              {isChallenging
                ? "Challenging your decision..."
                : "Challenge My Decision →"}
            </button>
          )}

          {challengeError && (
            <p className="challenge-error">{challengeError}</p>
          )}

          {isChallenging && (
            <p className="challenge-loading">
              Examining your assumptions and looking for blind spots...
            </p>
          )}

          {challenge && (
            <div className="challenge-results">
              <div className="challenge-card">
                <span className="section-kicker">CORE ASSUMPTION</span>
                <h3>What you're assuming</h3>
                <p>{challenge.coreAssumption}</p>
              </div>

              <div className="challenge-card">
                <span className="section-kicker">BLIND SPOTS</span>
                <h3>What you might be missing</h3>
                <ul>
                  {challenge.blindSpots.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="challenge-card">
                <span className="section-kicker">COUNTERARGUMENTS</span>
                <h3>The other side of the story</h3>
                <ul>
                  {challenge.counterArguments.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="challenge-card">
                <span className="section-kicker">OVERLOOKED RISKS</span>
                <h3>What could go wrong</h3>
                <ul>
                  {challenge.overlookedRisks.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="challenge-card">
                <span className="section-kicker">ALTERNATIVE PERSPECTIVE</span>
                <h3>Look at it differently</h3>
                <p>{challenge.alternativePerspective}</p>
              </div>

              <div className="challenge-card">
                <span className="section-kicker">CHALLENGING QUESTIONS</span>
                <h3>Questions worth asking</h3>
                <ul>
                  {challenge.challengingQuestions.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <button
                className="challenge-button"
                onClick={handleChallenge}
                disabled={isChallenging}
              >
                Challenge Again ↻
              </button>
            </div>
          )}
        </section>
      )}

      {!analysisStale && activeTab === "compare" && (
        <section className="comparison-section">
          <span className="section-kicker">SIDE-BY-SIDE ANALYSIS</span>
          <h2>Compare your options.</h2>
          <p className="comparison-intro">
            Explore the strengths, disadvantages and uncertainties of each
            available option before making your decision.
          </p>

          {(!decision.options || decision.options.length < 2) && (
            <p className="comparison-empty">
              At least two options are required. Edit your decision to add them.
            </p>
          )}

          {decision.options?.length >= 2 && !comparison && (
            <div className="comparison-generate">
              <p>
                DECISION will evaluate each option using the same criteria.
                Unknown information will be clearly identified.
              </p>

              <button
                className="comparison-button"
                type="button"
                onClick={handleCompareOptions}
                disabled={isComparing}
              >
                {isComparing
                  ? "Comparing your options..."
                  : "Compare Options →"}
              </button>
            </div>
          )}

          {comparisonError && (
            <p className="comparison-error">{comparisonError}</p>
          )}

          {isComparing && (
            <p className="comparison-loading" role="status">
              Evaluating advantages, disadvantages, risks and long-term
              impact...
            </p>
          )}

          {comparison && (
            <>
              <div className="comparison-table-wrapper">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>CRITERIA</th>
                      {comparison.options.map((option, index) => (
                        <th key={index}>{option.name}</th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {[
                      ["Advantages", "advantages"],
                      ["Disadvantages", "disadvantages"],
                      ["Risks", "risks"],
                      ["Long-term impact", "longTermImpact"],
                      ["Unknowns", "unknowns"],
                    ].map(([label, key]) => (
                      <tr key={key}>
                        <th>{label}</th>
                        {comparison.options.map((option, index) => (
                          <td key={index}>
                            {option[key]?.length > 0 ? (
                              <ul>
                                {option[key].map((item, itemIndex) => (
                                  <li key={itemIndex}>{item}</li>
                                ))}
                              </ul>
                            ) : (
                              <span className="comparison-unknown">
                                Unknown
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {comparison.overallNotes?.length > 0 && (
                <section className="comparison-notes">
                  <span className="section-kicker">FINAL OBSERVATIONS</span>
                  <h3>What stands out</h3>
                  <ul>
                    {comparison.overallNotes.map((note, index) => (
                      <li key={index}>{note}</li>
                    ))}
                  </ul>
                </section>
              )}

              <button
                className="comparison-button secondary"
                type="button"
                onClick={handleCompareOptions}
                disabled={isComparing}
              >
                {isComparing ? "Comparing..." : "Regenerate Comparison ↻"}
              </button>
            </>
          )}
        </section>
      )}

      {activeTab === "simulator" && (
        <Simulator decision={decision} onDecisionUpdate={onDecisionUpdate} />
      )}
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        style={{ display: "none" }}
        />
      <p className="analysis-disclaimer">
        DECISION helps you think through your options. The final choice is
        yours.
      </p>
    </div>
  );
}
