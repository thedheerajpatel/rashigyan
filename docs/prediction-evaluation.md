# Prediction evaluation

No real-world predictive accuracy improvement has been established. Engine checks,
birth-time perturbations and agreement across traditional systems are not evidence
that future life events can be predicted.

## Birth-time sensitivity

For a known birth time, chat computes seven charts at UTC offsets of −15, −10,
−5, 0, +5, +10 and +15 minutes. It compares cusp sign/star/sub/sub-sub lords,
planet houses, Moon classifications, D9/D10 and active dasha lords. It reports
the sampled range of computed dasha boundaries, not event dates. This fixed
experiment is not a user-specified confidence interval, continuous search, or
birth-time rectification. Unchanged samples do not prove continuous stability.
Unknown-time charts do not run this experiment. Historical timezone uncertainty,
model differences and location uncertainty are not covered by this experiment.

Chat passes the result and deterministic topic-relevant evidence limits to the
model on every turn. Missing metadata or sensitivity results remain unverified.
All chart data is client-computed, not independently checked by the server.

## Measuring forecasts

Keep private evaluation data outside the repository and never publish birth
details or identifiable life events. Obtain explicit consent. Use random IDs;
this tool needs no names, birth dates or birth locations. The following is a
synthetic schema example, not a person or an observed success:

```json
{
  "schemaVersion": 1,
  "kind": "synthetic-fixture",
  "cases": [{
    "id": "synthetic-001",
    "topic": "first-job-start",
    "issuedOn": "2025-12-31",
    "horizonStart": "2026-01-01",
    "horizonEnd": "2026-12-31",
    "predictedWindows": [{"start": "2026-03-01", "end": "2026-03-31"}],
    "outcomeDate": "2026-03-12",
    "observedThrough": "2026-12-31"
  }]
}
```

Run `node scripts/evaluate-predictions.mjs /absolute/path/to/private-data.json`.
For genuinely consented, blinded evaluation data use `kind: "consented-holdout"`.
That label is a declaration; software cannot verify consent or blinding.

- Predefine each event operationally (for example, first paid working day, not
  vaguely “career progress”), the forecast horizon and exclusion rules.
- Freeze forecasts and model/rule versions before outcomes are revealed. The
  evaluator checks declared dates but cannot authenticate them. Do not backdate
  a retrospectively fitted prediction. For historical holdouts, arrange separate
  custody of outcome labels and independently audit the blinded workflow.
- Include consecutive eligible cases, negatives and abstentions, not just
  successes. Every case must be observed through the full horizon. `null` means
  the predefined event did not occur; `[]` means no timing forecast was made.
- For repeated events, predefine which occurrence counts. Do not pick the event
  date that best matches after seeing forecasts.
- Compare old/new rules on the same held-out IDs and horizons; do not retune on
  that holdout. Include non-astrological baselines and independent evaluation.
- Report false alarms, recall, abstention and covered time as well as hits. A
  year-long window can trivially hit every event in the year. Overlapping windows
  are merged so the same day is not counted twice.
- The tool reports descriptive fractions and an illustrative uniform-timing
  expected-hit count. Neither is a calibrated probability, significance test,
  confidence interval or proof of predictive validity. Event timing is generally
  not uniform, and clustered cases require additional statistical design.

Do not add fabricated cases to make an accuracy percentage. Synthetic fixtures
verify implementation only and are prominently labelled in reports.
