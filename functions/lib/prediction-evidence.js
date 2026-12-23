const TOPIC_HOUSES = {
  marriage: [2, 5, 7, 11], career: [2, 6, 7, 10, 11], foreign: [3, 9, 12],
  wealth: [2, 6, 10, 11], property: [2, 4, 11, 12],
  children: [2, 4, 5, 9, 11], love: [5, 7, 8, 12], health: [1, 5, 6, 8, 11, 12],
  litigation: [5, 6, 8, 11, 12]
};

export function assessPredictionEvidence(chart, topics = []) {
  const quality = chart.dataQuality || {};
  const reasons = [];
  const sensitivity = chart.timeSensitivity;
  const requiredHouses = [...new Set(topics.flatMap(topic => TOPIC_HOUSES[topic] || []))];
  const expectedOffsets = [-15, -10, -5, 0, 5, 10, 15];
  const validSensitivity = !chart.timeUnknown && sensitivity?.method === 'sampled-utc-perturbation-v1' &&
    sensitivity.radiusMinutes === 15 &&
    JSON.stringify(sensitivity.sampleOffsetsMinutes) === JSON.stringify(expectedOffsets) &&
    ['cuspChanges', 'planetHouseChanges', 'moonChanges', 'dashaLordChanges', 'divisionalChanges', 'periodBoundaryRanges']
      .every(key => Array.isArray(sensitivity[key])) &&
    sensitivity.cuspChanges.every(change => change && Number.isInteger(change.house) && change.house >= 1 && change.house <= 12 && Array.isArray(change.changed)) &&
    sensitivity.periodBoundaryRanges.length === 3 &&
    sensitivity.periodBoundaryRanges.every(period => period && Array.isArray(period.lords) &&
      ['earliestStartUtc', 'latestStartUtc', 'earliestEndUtc', 'latestEndUtc'].every(key => typeof period[key] === 'string' && Number.isFinite(Date.parse(period[key]))));
  const changes = validSensitivity ? sensitivity.cuspChanges : [];
  const affectedHouses = changes.filter(change => requiredHouses.includes(change.house)).map(change => change.house);
  if (chart.timeUnknown) reasons.push('birth-time-unknown');
  if (typeof quality.timezone !== 'string' || !quality.timezone || typeof quality.utc !== 'string' ||
      !Number.isFinite(Date.parse(quality.utc)) || !quality.timeAccuracy ||
      typeof quality.lat !== 'number' || !Number.isFinite(quality.lat) || Math.abs(quality.lat) > 90 ||
      typeof quality.lon !== 'number' || !Number.isFinite(quality.lon) || Math.abs(quality.lon) > 180) reasons.push('missing-input-provenance');
  if (typeof chart.meta?.ephemeris !== 'string' || !chart.meta.ephemeris.startsWith('astronomy-engine')) reasons.push('approximate-or-unidentified-ephemeris');
  if (quality.houseFallback || /equal|fallback/i.test(chart.meta?.houseSystem || '') || sensitivity?.houseFallback) reasons.push('house-system-fallback');
  if (!chart.timeUnknown && chart.mode !== 'horary' && !validSensitivity) reasons.push('sensitivity-not-evaluated');
  if (affectedHouses.length) reasons.push('topic-cusps-change-with-birth-time');
  if (validSensitivity && sensitivity.planetHouseChanges.length) reasons.push('planet-houses-change-with-birth-time');
  if (validSensitivity && sensitivity.moonChanges.length) reasons.push('moon-classification-changes-with-birth-time');
  if (validSensitivity && sensitivity.dashaLordChanges.length) reasons.push('active-dasha-lords-change-with-birth-time');
  if (validSensitivity && sensitivity.divisionalChanges.length) reasons.push('divisional-chart-changes-with-birth-time');
  return {
    status: chart.timeUnknown ? 'insufficient-birth-time' : reasons.length ? 'limited-input-evidence' : 'reference-data-available',
    provenance: 'Derived from client-supplied chart, not independently server-verified.',
    predictiveValidation: 'not-established',
    calibratedProbability: null,
    exactEventDatesSupported: false,
    relevantHouses: requiredHouses,
    affectedHouses,
    reasons,
    sensitivity: validSensitivity ? sensitivity : null,
    instruction: 'These are data-quality limits, not a success score. Use only supplied period windows as traditional interpretations. Never treat sampled agreement, multiple systems or heuristic scores as validated event probabilities. State relevant limitations before discussing timing.'
  };
}
