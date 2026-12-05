import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import Overview from "./components/Overview.jsx";
import DecisionModal from "./components/DecisionModal.jsx";
import AnalysisView from "./components/AnalysisView.jsx";
import "./App.css";

export default function App() {
  const [serverStatus, setServerStatus] = useState("checking");
  const [decisions, setDecisions] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [activeDecision, setActiveDecision] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const [editingDecision, setEditingDecision] = useState(null);

  function handleEditDecision(decision) {
    setEditingDecision(decision);
    setTitle(decision.title);
    setDescription(decision.description || "");
    setShowModal(true);
    setAnalysisError("");
  }

  async function handleUpdateDecision(event) {
    event.preventDefault();

    if (!editingDecision || !title.trim()) return;

    setIsAnalyzing(true);
    setAnalysisError("");

    try {
      const response = await fetch(
        `http://localhost:3000/api/decisions/${editingDecision.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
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
    }
  }

  useEffect(() => {
    fetch("http://localhost:3000/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend error");
        }

        return response.json();
      })
      .then(() => setServerStatus("connected"))
      .catch(() => setServerStatus("disconnected"));
  }, []);

  useEffect(() => {
    async function loadDecisions() {
      try {
        const response = await fetch("http://localhost:3000/api/decisions");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to load decisions");
        }

        setDecisions(data.decisions);
      } catch (error) {
        console.error("Failed to load decisions:", error);
      }
    }

    loadDecisions();
  }, []);

  async function handleCreateDecision(event) {
    event.preventDefault();

    if (!title.trim()) return;

    setIsAnalyzing(true);
    setAnalysisError("");

    const newDecision = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      createdAt: new Date().toLocaleDateString(),
    };

    try {
      const response = await fetch("http://localhost:3000/api/gemini/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: `Decision: ${newDecision.title}

Additional context:
${newDecision.description || "No additional context provided."}`,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze decision.");
      }

      const saveResponse = await fetch("http://localhost:3000/api/decisions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newDecision,
          analysis: data.analysis,
        }),
      });

      const savedData = await saveResponse.json();

      if (!saveResponse.ok || !savedData.success) {
        throw new Error(savedData.error || "Failed to save decision.");
      }

      const completedDecision = savedData.decision;

      setDecisions((previous) => [completedDecision, ...previous]);

      setActiveDecision(completedDecision);
      setShowModal(false);
      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Decision analysis failed:", error);
      setAnalysisError(error.message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function closeModal() {
    setShowModal(false);
    setTitle("");
    setDescription("");
    setAnalysisError("");
    setEditingDecision(null);
  }

  function returnToOverview() {
    setActiveDecision(null);
  }

  async function handleDeleteDecision(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this decision?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:3000/api/decisions/${id}`,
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
  return (
    <div className="app">
      <Sidebar />

      <main className="main-content">
        <Topbar status={serverStatus} />

        {activeDecision ? (
          <AnalysisView decision={activeDecision} onBack={returnToOverview} />
        ) : (
          <Overview
            decisions={decisions}
            onCreate={() => setShowModal(true)}
            onSelectDecision={setActiveDecision}
            onDeleteDecision={handleDeleteDecision}
            onEditDecision={handleEditDecision}
          />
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
            editingDecision ? handleUpdateDecision : handleCreateDecision
          }
          isAnalyzing={isAnalyzing}
          error={analysisError}
        />
      )}

      {isAnalyzing && (
        <div className="analysis-loading">
          <div className="analysis-loading-content">
            <span className="section-kicker">DECISION ENGINE</span>
            <h2>Thinking through your decision...</h2>
            <p>Identifying factors, risks and unanswered questions.</p>
          </div>
        </div>
      )}
    </div>
  );
}
