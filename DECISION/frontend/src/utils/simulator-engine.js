
export function calculateSimulation(variables) {
  let totalImpact = 0;
  let totalImportance = 0;

  const results = variables.map((variable) => {
    const {
      id,
      name,
      baselineValue,
      simulatedValue,
      unit,
      direction,
      importance,
    } = variable;

    const baseline = Number(baselineValue);
    const simulated = Number(simulatedValue);
    const weight = Number(importance);

    if (
      !Number.isFinite(baseline) ||
      !Number.isFinite(simulated) ||
      !Number.isFinite(weight) ||
      baseline < 0 ||
      simulated < 0 ||
      weight < 1 ||
      weight > 5 ||
      !["higher", "lower"].includes(direction)
    ) {
      throw new Error(`Invalid simulator variable: ${name}`);
    }

    const difference = simulated - baseline;

    const percentageChange =
      baseline === 0
        ? null
        : (difference / baseline) * 100;

    const impactPercent =
      percentageChange === null
        ? null
        : direction === "higher"
          ? percentageChange
          : -percentageChange;

    if (impactPercent !== null) {
      totalImpact += impactPercent * weight;
      totalImportance += weight;
    }

    return {
      id,
      name,
      baselineValue: baseline,
      simulatedValue: simulated,
      difference,
      percentageChange,
      impactPercent,
      unit,
      direction,
      importance: weight,
    };
  });

  const score =
    totalImportance === 0
      ? null
      : totalImpact / totalImportance;

  let interpretation = "Not enough baseline data to calculate an overall impact.";

  if (score !== null) {
    if (score > 0) {
      interpretation = "Positive impact on the selected factors.";
    } else if (score < 0) {
      interpretation = "Negative impact on the selected factors.";
    } else {
      interpretation = "No overall change in the selected factors.";
    }
  }

  return {
    results,
    score,
    interpretation,
  };
}
