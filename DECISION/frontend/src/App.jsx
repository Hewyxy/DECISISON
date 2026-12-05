
import { useEffect, useState } from "react";

function App() {
  const [serverStatus, setServerStatus] = useState("Checking...");
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3000/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Server responded with an error");
        }

        return response.json();
      })
      .then((data) => {
        setServerStatus(data.message);
      })
      .catch((error) => {
        console.error(error);
        setError("Could not connect to backend");
      });
  }, []);

  return (
    <div>
      <h1>DECISION</h1>

      <h2>Backend connection:</h2>

      {error ? (
        <p>{error}</p>
      ) : (
        <p>{serverStatus}</p>
      )}
    </div>
  );
}

export default App;
