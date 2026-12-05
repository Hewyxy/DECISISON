import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import Overview from "./components/Overview.jsx";
import DecisionModal from "./components/DecisionModal.jsx";
import "./App.css";

export default function App() {
  const [serverStatus, setServerStatus] = useState("checking");
  const [decisions, setDecisions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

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

  function handleCreateDecision(event) {
    event.preventDefault();

    if (!title.trim()) return;

    setDecisions((previous) => [
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        createdAt: new Date().toLocaleDateString(),
      },
      ...previous,
    ]);

    setTitle("");
    setDescription("");
    setShowModal(false);
  }

  function closeModal() {
    setShowModal(false);
    setTitle("");
    setDescription("");
  }

  return (
    <div className="app">
      <Sidebar />

      <main className="main-content">
        <Topbar status={serverStatus} />
        <Overview
          decisions={decisions}
          onCreate={() => setShowModal(true)}
        />
      </main>

      {showModal && (
        <DecisionModal
          title={title}
          description={description}
          setTitle={setTitle}
          setDescription={setDescription}
          onClose={closeModal}
          onSubmit={handleCreateDecision}
        />
      )}
    </div>
  );
}

