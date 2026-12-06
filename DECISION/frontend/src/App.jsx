import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import Overview from "./components/Overview.jsx";
import DecisionModal from "./components/DecisionModal.jsx";
import ClarificationModal from "./components/ClarificationModal.jsx";
import AnalysisView from "./components/AnalysisView.jsx";
import { API_BASE_URL } from "./config/api.js";
import "./App.css";

export default function App() {
  const [serverStatus, setServerStatus] = useState("checking");
  const [decisions, setDecisions] = useState([]);
  const [isLoadingDecisions, setIsLoadingDecisions] = useState(true);
  const [decisionsError, setDecisionsError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showClarification, setShowClarification] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [options, setOptions] = useState(["", ""]);

  const [clarification, setClarification] = useState(null);
  const [answers, setAnswers] = useState({});

  const [activeDecision, setActiveDecision] = useState(null);
  const [autoPlayAnalysisSignal, setAutoPlayAnalysisSignal] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [analysisError, setAnalysisError] = useState("");

  const [editingDecision, setEditingDecision] = useState(null);

  const [activePage, setActivePage] = useState("overview");

  const [decisionSearch, setDecisionSearch] = useState("");
  const [decisionFilter, setDecisionFilter] = useState("all");

  // Open the form for creating a new decision
  function openCreateModal() {
    setEditingDecision(null);
    setTitle("");
    setDescription("");
    setAnalysisError("");
    setShowModal(true);
    setOptions(["", ""]);
  }

  // Open the form for editing an existing decision
  function handleEditDecision(decision) {
    setEditingDecision(decision);
    setTitle(decision.title);
    setDescription(decision.description || "");
    setShowModal(true);
    setAnalysisError("");
    setOptions(decision.options?.length >= 2 ? decision.options : ["", ""]);
  }

  // Update an existing decision
  async function handleUpdateDecision(event) {
    event.preventDefault();

    if (!editingDecision || !title.trim()) return;

    setIsAnalyzing(true);
    setLoadingMessage("Saving your changes...");
    setAnalysisError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/decisions/${editingDecision.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            options: options.filter((option) => option.trim()),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update decision.");
      }

      const updatedDecision = data.decision;

      setDecisions((previous) =>
        previous.map((decision) =>
          decision.id === updatedDecision.id ? updatedDecision : decision,
        ),
      );

      if (activeDecision?.id === updatedDecision.id) {
        setActiveDecision(updatedDecision);
      }

      setShowModal(false);
      setEditingDecision(null);
      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Decision update failed:", error);
      setAnalysisError(error.message);
    } finally {
      setIsAnalyzing(false);
      setLoadingMessage("");
    }
  }

  // Check backend connection
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend error");
        }

        return response.json();
      })
      .then(() => setServerStatus("connected"))
      .catch(() => setServerStatus("disconnected"));
  }, []);

  // Load saved decisions and allow the user to retry if the request fails.
  const loadDecisions = useCallback(async () => {
    setIsLoadingDecisions(true);
    setDecisionsError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/decisions`);
      const data = await response.json();

      if (!response.ok || !data.success || !Array.isArray(data.decisions)) {
        throw new Error(data.error || "The API returned an unexpected response.");
      }

      setDecisions(data.decisions);
      setServerStatus("connected");
    } catch (error) {
      console.error("Failed to load decisions:", error);
      setDecisionsError(
        `Unable to load saved decisions. ${error.message || "Check your connection."} Check that the DECISION API and database are running, then retry.`,
      );
    } finally {
      setIsLoadingDecisions(false);
    }
  }, []);

  useEffect(() => {
    loadDecisions();
  }, [loadDecisions]);

  // Step 1: Ask Gemini to generate clarification questions
  async function handleStartClarification(event) {
    event.preventDefault();

    if (!title.trim()) return;

    setIsAnalyzing(true);
    setLoadingMessage("Understanding your situation...");
    setAnalysisError("");

    try {
      const initialContext = `Decision: ${title.trim()}


Additional context:
${description.trim() || "No additional context provided."}

Options being considered:
${
  options
    .filter((option) => option.trim())
    .map((option, index) => `${index + 1}. ${option.trim()}`)
    .join("\n") || "No options provided yet."
}`;

      const response = await fetch(`${API_BASE_URL}/api/gemini/clarify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: initialContext,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to generate clarification questions.",
        );
      }

      if (!Array.isArray(data.clarification?.questions)) {
        throw new Error("Gemini returned an invalid clarification response.");
      }

      setClarification(data.clarification);

      const initialAnswers = {};

      data.clarification.questions.forEach((question) => {
        initialAnswers[question.id] = "";
      });

      setAnswers(initialAnswers);
      setShowModal(false);
      setShowClarification(true);
    } catch (error) {
      console.error("Clarification generation failed:", error);
      setAnalysisError(error.message);
    } finally {
      setIsAnalyzing(false);
      setLoadingMessage("");
    }
  }

  // Step 2: Analyze the decision using the user's answers
  async function handleCompleteDecision(event) {
    event.preventDefault();

    if (!clarification) return;

    setIsAnalyzing(true);
    setLoadingMessage("Analyzing your decision...");
    setAnalysisError("");

    const completedClarification = {
      introduction: clarification.introduction,
      questions: clarification.questions.map((question) => ({
        ...question,
        answer: (answers[question.id] || "").trim(),
      })),
    };

    const clarificationContext = completedClarification.questions
      .map((question, index) => {
        return `Question ${index + 1}: ${question.question}
Answer: ${question.answer || "Not provided — this information is unknown."}`;
      })
      .join("\n\n");

    const fullContext = `Decision: ${title.trim()}

Initial context:
${description.trim() || "No additional context provided."}

Options being considered:
${
  options
    .filter((option) => option.trim())
    .map((option, index) => `${index + 1}. ${option.trim()}`)
    .join("\n") || "No options provided yet."
}
Clarification questions and answers:
${clarificationContext || "No clarification questions were generated."}

IMPORTANT:
Treat unanswered questions as unknown information.
Do not invent answers or make assumptions about missing details.`;

    try {
      // Ask Gemini for the full analysis
      const response = await fetch(`${API_BASE_URL}/api/gemini/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: fullContext,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze decision.");
      }

      const newDecision = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        options: options.filter((option) => option.trim()),
      };

      // Save the analysis and clarification answers in the database
      const saveResponse = await fetch(`${API_BASE_URL}/api/decisions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newDecision,
          analysis: data.analysis,
          clarification: completedClarification,
        }),
      });

      const savedData = await saveResponse.json();

      if (!saveResponse.ok || !savedData.success) {
        throw new Error(savedData.error || "Failed to save decision.");
      }

      const completedDecision = savedData.decision;

      setDecisions((previous) => [completedDecision, ...previous]);
      setAutoPlayAnalysisSignal({
        decisionId: completedDecision.id,
        token: crypto.randomUUID(),
      });
      setActiveDecision(completedDecision);

      setShowClarification(false);
      setClarification(null);
      setAnswers({});
      setTitle("");
      setDescription("");
      setEditingDecision(null);
    } catch (error) {
      console.error("Decision analysis failed:", error);
      setAnalysisError(error.message);
    } finally {
      setIsAnalyzing(false);
      setLoadingMessage("");
    }
  }

  // Return to the initial decision form
  function returnToDecisionForm() {
    setShowClarification(false);
    setShowModal(true);
    setAnalysisError("");
  }

  // Close all creation dialogs
  function closeModal() {
    setShowModal(false);
    setShowClarification(false);
    setTitle("");
    setDescription("");
    setClarification(null);
    setAnswers({});
    setAnalysisError("");
    setEditingDecision(null);
    setOptions(["", ""]);
  }

  function returnToOverview() {
    setActiveDecision(null);
  }

  // Delete a decision
  async function handleDeleteDecision(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this decision?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/decisions/${id}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to delete decision.");
      }

      setDecisions((previous) =>
        previous.filter((decision) => decision.id !== id),
      );

      if (activeDecision?.id === id) {
        setActiveDecision(null);
      }
    } catch (error) {
      console.error("Delete failed:", error);
      alert(error.message);
    }
  }
  const completedCount = decisions.filter(
    (item) => item.status === "completed",
  ).length;

  const inProgressCount = decisions.length - completedCount;

  const completionRate =
    decisions.length > 0
      ? Math.round((completedCount / decisions.length) * 100)
      : 0;

  const recommendationCount = decisions.filter(
    (item) => !item.analysis_stale && item.recommendation,
  ).length;

  // Count recurring factors
  const factorCounts = new Map();

  decisions.forEach((decision) => {
    if (decision.analysis_stale) return;

    const factors = decision.analysis?.factors || [];

    factors.forEach((factor) => {
      const key = factor.trim().toLowerCase();

      if (!key) return;

      const existing = factorCounts.get(key);

      factorCounts.set(key, {
        name: existing?.name || factor.trim(),
        count: (existing?.count || 0) + 1,
      });
    });
  });

  const commonFactors = [...factorCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Count recurring risks
  const riskCounts = new Map();

  decisions.forEach((decision) => {
    if (decision.analysis_stale) return;

    const risks = decision.analysis?.risks || [];

    risks.forEach((risk) => {
      const key = risk.trim().toLowerCase();

      if (!key) return;

      const existing = riskCounts.get(key);

      riskCounts.set(key, {
        name: existing?.name || risk.trim(),
        count: (existing?.count || 0) + 1,
      });
    });
  });

  const recurringRisks = [...riskCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const filteredDecisions = decisions.filter((decision) => {
    const search = decisionSearch.toLowerCase();

    const matchesSearch =
      decision.title.toLowerCase().includes(search) ||
      (decision.description || "").toLowerCase().includes(search);

    const matchesFilter =
      decisionFilter === "all" ||
      (decisionFilter === "completed"
        ? decision.status === "completed"
        : decision.status !== "completed");

    return matchesSearch && matchesFilter;
  });

  function handleDecisionUpdate(updatedDecision) {
    setDecisions((previous) =>
      previous.map((item) =>
        item.id === updatedDecision.id ? updatedDecision : item,
      ),
    );

    setActiveDecision(updatedDecision);
  }

  const consumeAutoPlayAnalysisSignal = useCallback((token) => {
    setAutoPlayAnalysisSignal((current) =>
      current?.token === token ? null : current,
    );
  }, []);

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          setActiveDecision(null);
          setActivePage(page);
        }}
      />

      <main className="main-content">
        <Topbar status={serverStatus} />

        {activeDecision ? (
          <AnalysisView
            decision={activeDecision}
            autoPlayAnalysisSignal={autoPlayAnalysisSignal}
            onAutoPlayAnalysisConsumed={consumeAutoPlayAnalysisSignal}
            onBack={returnToOverview}
            onDecisionUpdate={handleDecisionUpdate}
          />
        ) : activePage === "overview" ? (
          <Overview
            decisions={decisions}
            isLoading={isLoadingDecisions}
            error={decisionsError}
            onRetry={loadDecisions}
            onCreate={openCreateModal}
            onSelectDecision={setActiveDecision}
            onDeleteDecision={handleDeleteDecision}
            onEditDecision={handleEditDecision}
          />
        ) : activePage === "decisions" ? (
          <section className="page-content">
            <span className="section-kicker">YOUR WORKSPACE</span>
            <h1>My decisions.</h1>
            <p>Every decision you've analyzed and saved.</p>

            <div className="decisions-toolbar">
              <div className="decisions-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search your decisions..."
                  value={decisionSearch}
                  onChange={(event) => setDecisionSearch(event.target.value)}
                />
              </div>

              <select
                value={decisionFilter}
                onChange={(event) => setDecisionFilter(event.target.value)}
                aria-label="Filter decisions"
              >
                <option value="all">All decisions</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="decisions-list">
              {isLoadingDecisions ? (
                <p className="decision-load-state" role="status">
                  Loading your saved decisions…
                </p>
              ) : decisionsError ? (
                <div className="decision-load-state decision-load-error" role="alert">
                  <p>{decisionsError}</p>
                  <button type="button" onClick={loadDecisions}>
                    Retry loading decisions
                  </button>
                </div>
              ) : filteredDecisions.length === 0 ? (
                <p>
                  {decisions.length === 0
                    ? "No decisions yet. Create your first one from Overview."
                    : "No decisions match your search."}
                </p>
              ) : (
                filteredDecisions.map((decision) => (
                  <article className="decision-list-item" key={decision.id}>
                    <div>
                      <h3>{decision.title}</h3>
                      <p>{decision.description || "No additional context."}</p>
                      <span>
                        {decision.status === "completed"
                          ? "Completed"
                          : "In progress"}
                      </span>
                    </div>

                    <div className="decision-list-actions">
                      <button
                        type="button"
                        onClick={() => setActiveDecision(decision)}
                      >
                        Open
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEditDecision(decision)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDecision(decision.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        ) : (
          <section className="page-content insights-page">
            <span className="section-kicker">YOUR PROGRESS</span>
            <h1>Insights.</h1>
            <p>A closer look at your decision-making activity.</p>

            {/* Main statistics */}
            <div className="insights-grid">
              <div className="insight-card">
                <span>Total decisions</span>
                <strong>{decisions.length}</strong>
              </div>

              <div className="insight-card">
                <span>Completed</span>
                <strong>{completedCount}</strong>
              </div>

              <div className="insight-card">
                <span>In progress</span>
                <strong>{inProgressCount}</strong>
              </div>

              <div className="insight-card">
                <span>AI recommendations</span>
                <strong>{recommendationCount}</strong>
              </div>
            </div>

            {/* Completion rate */}
            <section className="insight-panel">
              <div className="insight-panel-heading">
                <div>
                  <span className="section-kicker">WORKSPACE PROGRESS</span>
                  <h2>Completion rate</h2>
                </div>

                <strong>{completionRate}%</strong>
              </div>

              <div className="insight-progress-track">
                <div
                  className="insight-progress-fill"
                  style={{ width: `${completionRate}%` }}
                />
              </div>

              <p>
                {completedCount} of {decisions.length} decisions completed.
              </p>
            </section>

            {/* Common factors */}
            <div className="insight-analysis-grid">
              <section className="insight-panel">
                <span className="section-kicker">RECURRING PATTERNS</span>
                <h2>Common factors</h2>

                {commonFactors.length > 0 ? (
                  <div className="insight-ranking">
                    {commonFactors.map((factor, index) => (
                      <div className="insight-ranking-item" key={factor.name}>
                        <span className="insight-ranking-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="insight-ranking-name">
                          {factor.name}
                        </span>

                        <span className="insight-ranking-count">
                          {factor.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="insight-empty">
                    No factors available yet. Analyze a decision to see
                    patterns.
                  </p>
                )}
              </section>

              {/* Recurring risks */}
              <section className="insight-panel">
                <span className="section-kicker">POTENTIAL CHALLENGES</span>
                <h2>Recurring risks</h2>

                {recurringRisks.length > 0 ? (
                  <div className="insight-ranking">
                    {recurringRisks.map((risk, index) => (
                      <div className="insight-ranking-item" key={risk.name}>
                        <span className="insight-ranking-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="insight-ranking-name">
                          {risk.name}
                        </span>

                        <span className="insight-ranking-count">
                          {risk.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="insight-empty">
                    No risks available yet. Analyze a decision to see patterns.
                  </p>
                )}
              </section>
            </div>

            <p className="insight-disclaimer">
              Insights are calculated from your saved decision analyses. They
              describe recurring patterns, not objective measures of decision
              quality.
            </p>
          </section>
        )}
      </main>

      {showModal && (
        <DecisionModal
          title={title}
          description={description}
          setTitle={setTitle}
          setDescription={setDescription}
          onClose={closeModal}
          onSubmit={
            editingDecision ? handleUpdateDecision : handleStartClarification
          }
          isEditing={Boolean(editingDecision)}
          isAnalyzing={isAnalyzing}
          error={analysisError}
          options={options}
          setOptions={setOptions}
        />
      )}

      {showClarification && clarification && (
        <ClarificationModal
          clarification={clarification}
          answers={answers}
          setAnswers={setAnswers}
          onSubmit={handleCompleteDecision}
          onClose={returnToDecisionForm}
          isAnalyzing={isAnalyzing}
          error={analysisError}
        />
      )}

      {isAnalyzing && (
        <div className="analysis-loading">
          <div className="analysis-loading-content">
            <span className="section-kicker">DECISION ENGINE</span>
            <h2>{loadingMessage || "Working on your decision..."}</h2>
            <p>
              DECISION is processing your information. This may take a moment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
