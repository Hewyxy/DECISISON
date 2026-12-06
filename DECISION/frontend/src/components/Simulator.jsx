import { useEffect, useState } from "react";
import { calculateSimulation } from "../utils/simulator-engine.js";
import { API_BASE_URL } from "../config/api.js";
import "./Simulator.css";

export default function Simulator({ decision, onDecisionUpdate }) {
  const [variables, setVariables] = useState(
    decision.simulator?.variables || [],
  );

  const [factorName, setFactorName] = useState("");
  const [baselineValue, setBaselineValue] = useState("");
  const [unit, setUnit] = useState("$");
  const [direction, setDirection] = useState("lower");
  const [importance, setImportance] = useState("3");

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setVariables(decision.simulator?.variables || []);
    setSaveMessage("");
    setError("");
  }, [decision.id, decision.simulator]);

  let simulation = null;

  try {
    if (variables.length > 0) {
      simulation = calculateSimulation(variables);
    }
  } catch (simulationError) {
    // The user may temporarily enter an invalid value.
  }

  function addFactor(event) {
    event.preventDefault();

    const baseline = Number(baselineValue);

    if (!factorName.trim() || baselineValue === "" ||
        !Number.isFinite(baseline) || baseline < 0) {
      setError("Enter a valid factor name and baseline value.");
      return;
    }

    const newFactor = {
      id: `factor-${Date.now()}`,
      name: factorName.trim(),
      baselineValue: baseline,
      simulatedValue: baseline,
      unit: unit.trim(),
      direction,
      importance: Number(importance),
    };

    setVariables((current) => [...current, newFactor]);

    setFactorName("");
    setBaselineValue("");
    setError("");
    setSaveMessage("");
  }

  function updateFactor(id, newValue) {
    setVariables((current) =>
      current.map((variable) =>
        variable.id === id
          ? { ...variable, simulatedValue: newValue }
          : variable,
      ),
    );

    setSaveMessage("");
  }

  function removeFactor(id) {
    setVariables((current) =>
      current.filter((variable) => variable.id !== id),
    );

    setSaveMessage("");
  }

  function resetScenario() {
    setVariables((current) =>
      current.map((variable) => ({
        ...variable,
        simulatedValue: variable.baselineValue,
      })),
    );

    setSaveMessage("");
    setError("");
  }

  async function saveScenario() {
    setIsSaving(true);
    setSaveMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/decisions/${decision.id}/simulator`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            simulator: { variables },
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save scenario.");
      }

      setVariables(data.simulator.variables);
      onDecisionUpdate?.({ ...decision, simulator: data.simulator });
      setSaveMessage("Scenario saved successfully.");
    } catch (saveError) {
      console.error("Simulator save failed:", saveError);
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  function formatValue(value, valueUnit) {
    return `${Number(value).toLocaleString(undefined, {
      maximumFractionDigits: 2,
    })}${valueUnit ? ` ${valueUnit}` : ""}`;
  }

  return (
    <section className="simulator-section">
      <span className="section-kicker">EXPLORE THE POSSIBILITIES</span>
      <h2>What If Simulator</h2>
      <p className="simulator-description">
        Change the values of important factors and explore how different
        scenarios could affect your decision.
      </p>

      <form className="simulator-add-form" onSubmit={addFactor}>
        <h3>Add a factor</h3>

        <div className="simulator-form-grid">
          <label>
            Factor name
            <input
              type="text"
              value={factorName}
              onChange={(event) => setFactorName(event.target.value)}
              placeholder="e.g. Monthly maintenance"
              required
            />
          </label>

          <label>
            Baseline value
            <input
              type="number"
              min="0"
              step="any"
              value={baselineValue}
              onChange={(event) => setBaselineValue(event.target.value)}
              placeholder="e.g. 250"
              required
            />
          </label>

          <label>
            Unit
            <input
              type="text"
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="e.g. $, months, hours"
            />
          </label>

          <label>
            Better when
            <select
              value={direction}
              onChange={(event) => setDirection(event.target.value)}
            >
              <option value="lower">Lower</option>
              <option value="higher">Higher</option>
            </select>
          </label>

          <label>
            Importance
            <select
              value={importance}
              onChange={(event) => setImportance(event.target.value)}
            >
              <option value="1">1 — Low</option>
              <option value="2">2</option>
              <option value="3">3 — Medium</option>
              <option value="4">4</option>
              <option value="5">5 — High</option>
            </select>
          </label>
        </div>

        <button className="simulator-secondary-button" type="submit">
          + Add factor
        </button>
      </form>

      {variables.length === 0 ? (
        <div className="simulator-empty">
          <h3>No factors added yet</h3>
          <p>
            Add measurable factors that could influence your decision.
          </p>
        </div>
      ) : (
        <>
          <div className="simulator-factors">
            <div className="simulator-factors-header">
              <h3>Your factors</h3>
              <button
                type="button"
                className="simulator-text-button"
                onClick={resetScenario}
              >
                Reset scenario
              </button>
            </div>

            {variables.map((variable) => (
              <article className="simulator-factor" key={variable.id}>
                <div className="simulator-factor-heading">
                  <div>
                    <h4>{variable.name}</h4>
                    <span>
                      Better when {variable.direction} · Importance{" "}
                      {variable.importance}/5
                    </span>
                  </div>

                  <button
                    type="button"
                    className="simulator-remove-button"
                    onClick={() => removeFactor(variable.id)}
                    aria-label={`Remove ${variable.name}`}
                  >
                    ×
                  </button>
                </div>

                <div className="simulator-values">
                  <div>
                    <span>BASELINE</span>
                    <strong>
                      {formatValue(variable.baselineValue, variable.unit)}
                    </strong>
                  </div>

                  <div>
                    <span>SIMULATED</span>
                    <strong>
                      {formatValue(variable.simulatedValue, variable.unit)}
                    </strong>
                  </div>
                </div>

                <label className="simulator-value-input">
                  Scenario value
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={variable.simulatedValue}
                    onChange={(event) =>
                      updateFactor(variable.id, event.target.value)
                    }
                  />
                </label>

                {simulation && (
                  <p className="simulator-factor-impact">
                    {simulation.results.find(
                      (result) => result.id === variable.id,
                    )?.impactPercent == null
                      ? "Impact cannot be calculated from a zero baseline."
                      : `Relative impact: ${
                          simulation.results
                            .find((result) => result.id === variable.id)
                            .impactPercent > 0
                            ? "+"
                            : ""
                        }${simulation.results
                          .find((result) => result.id === variable.id)
                          .impactPercent.toFixed(2)}%`}
                  </p>
                )}
              </article>
            ))}
          </div>

          <div className="simulator-results">
            <span className="section-kicker">SCENARIO OUTCOME</span>
            <h3>Overall impact</h3>

            {simulation ? (
              <>
                <strong
                  className={`simulator-score ${
                    simulation.score > 0
                      ? "positive"
                      : simulation.score < 0
                        ? "negative"
                        : ""
                  }`}
                >
                  {simulation.score === null
                    ? "N/A"
                    : `${simulation.score > 0 ? "+" : ""}${simulation.score.toFixed(2)}%`}
                </strong>

                <p>{simulation.interpretation}</p>
              </>
            ) : (
              <p>
                The current values cannot be calculated. Check your inputs.
              </p>
            )}

            <p className="simulator-disclaimer">
              This is a simplified weighted comparison of percentage changes,
              not a prediction or probability of success.
            </p>
          </div>

          <button
            type="button"
            className="simulator-save-button"
            onClick={saveScenario}
            disabled={isSaving || !simulation}
          >
            {isSaving ? "Saving..." : "Save Scenario →"}
          </button>

          {saveMessage && (
            <p className="simulator-success">{saveMessage}</p>
          )}
        </>
      )}

      {error && <p className="simulator-error">{error}</p>}
    </section>
  );
}
