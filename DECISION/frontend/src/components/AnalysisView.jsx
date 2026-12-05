import "./AnalysisView.css";

export default function AnalysisView({ decision, onBack }) {
  const { analysis } = decision;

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

      <p className="analysis-disclaimer">
        DECISION helps you think through your options. The final choice is yours.
      </p>
    </div>
  );
}