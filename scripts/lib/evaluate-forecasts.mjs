const DAY_MS = 86400000;

function dayNumber(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Invalid ${field}`);
  const epoch = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== value) throw new Error(`Invalid ${field}`);
  return epoch / DAY_MS;
}

export function evaluateForecasts(dataset) {
  if (dataset?.schemaVersion !== 1 || !['synthetic-fixture', 'consented-holdout'].includes(dataset.kind) ||
      !Array.isArray(dataset.cases) || !dataset.cases.length) throw new Error('A nonempty version-1 labelled dataset is required');
  const ids = new Set();
  const rows = dataset.cases.map(record => {
    if (typeof record.id !== 'string' || !record.id.trim() || ids.has(record.id)) throw new Error('Unique anonymised case IDs required');
    ids.add(record.id);
    if (typeof record.topic !== 'string' || !record.topic.trim()) throw new Error('Predefined event topic required');
    const issued = dayNumber(record.issuedOn, 'issuedOn');
    const start = dayNumber(record.horizonStart, 'horizonStart');
    const end = dayNumber(record.horizonEnd, 'horizonEnd');
    const observed = dayNumber(record.observedThrough, 'observedThrough');
    if (issued >= start || end < start || observed < end) throw new Error('Forecast must precede horizon; full outcome observation is required');
    if (!Array.isArray(record.predictedWindows)) throw new Error('Explicit predictedWindows required; [] represents abstention');
    const windows = record.predictedWindows.map(window => {
      const lower = dayNumber(window.start, 'window.start');
      const upper = dayNumber(window.end, 'window.end');
      if (upper < lower || lower < start || upper > end) throw new Error('Window outside predefined horizon');
      return [lower, upper];
    }).sort((first, second) => first[0] - second[0]);
    const merged = [];
    for (const window of windows) {
      const last = merged[merged.length - 1];
      if (last && window[0] <= last[1] + 1) last[1] = Math.max(last[1], window[1]);
      else merged.push([...window]);
    }
    const outcome = record.outcomeDate === null ? null : dayNumber(record.outcomeDate, 'outcomeDate');
    if (outcome !== null && (outcome < start || outcome > end)) throw new Error('Outcome must be within horizon, or explicitly null');
    const coveredDays = merged.reduce((total, window) => total + window[1] - window[0] + 1, 0);
    return { id: record.id, topic: record.topic, forecastMade: merged.length > 0, outcomeOccurred: outcome !== null,
      hit: outcome !== null && merged.some(window => outcome >= window[0] && outcome <= window[1]),
      coveredDays, horizonDays: end - start + 1, windowFraction: coveredDays / (end - start + 1) };
  });
  const positives = rows.filter(row => row.outcomeOccurred);
  const negatives = rows.filter(row => !row.outcomeOccurred);
  const forecasts = rows.filter(row => row.forecastMade);
  const hits = rows.filter(row => row.hit).length;
  const fraction = (numerator, denominator) => denominator ? numerator / denominator : null;
  return {
    kind: dataset.kind, cases: rows.length, positiveCases: positives.length, negativeCases: negatives.length,
    forecasts: forecasts.length, abstentions: rows.length - forecasts.length, hits,
    forecastCoverage: forecasts.length / rows.length,
    hitFractionAmongForecasts: fraction(hits, forecasts.length),
    positiveCaseRecall: fraction(hits, positives.length),
    falseAlarmFractionAmongNegativeCases: fraction(negatives.filter(row => row.forecastMade).length, negatives.length),
    meanHorizonFractionCovered: rows.reduce((total, row) => total + row.windowFraction, 0) / rows.length,
    uniformTimingExpectedHitsOnPositiveCases: positives.reduce((total, row) => total + row.windowFraction, 0),
    warning: dataset.kind === 'synthetic-fixture'
      ? 'Synthetic software test only. No real-world prediction accuracy has been measured.'
      : 'Descriptive holdout results only, not proof of predictive validity. Consent, timestamps, blinding and outcome completeness require independent audit. Uniform timing is an illustrative baseline, not a real-world event model.',
    rows
  };
}
