# Astrology calculation benchmark and implementation decisions

Reviewed: 2026-12-23. Scope: a small set of relevant established tools and
primary documentation, not a survey of every astrology website. Public-page
features do not establish prediction success or reveal a provider's private
backend. No private report or birth details were submitted to competitors.

## Primary-source comparison

| Provider / project | What its own documentation actually establishes | Decision for this site |
| --- | --- | --- |
| Astrodienst / Swiss Ephemeris | Official page documents a high-precision ephemeris library and dual AGPL/professional licensing. The page currently describes Swiss Ephemeris 3, released 2026-12-04, based on JPL DE441. | A possible future independent reference/engine, not integrated in this patch. Choose licensing and deployment architecture first; do not relabel Astronomy Engine as Swiss. |
| Drik Panchang | Sidereal planetary-position page exposes local time, seconds, location/DST conventions; states default Lahiri, configurable ayanamsa, and mean/true Rahu/Ketu. | Preserve seconds and explicit UTC, location and node/ayanamsa metadata. Its page does not prove which private calculation library it uses. |
| Jagannatha Hora | Official feature list documents configurable ayanamsa, mean/true nodes, geocentric/topocentric and true/apparent positions, multiple dasha levels and alternative dasha-year conventions including 365.2425 and 360 days. | Compare matching conventions, not just displayed dates. Do not equate JHora's Lahiri/default chart with KP-Newcomb. |
| Prokerala API | Official linked OpenAPI YAML documents ayanamsa values (including KP and kp-new), coordinates, ISO-8601 datetime with seconds/offset, and an optional year_length parameter for applicable endpoints (365.25/360 days). | A potential authenticated external comparison service; not called or installed. A matching option name does not establish identical formula constants. No inference about its private ephemeris backend. |
| KP Vaani | Prior bounded public-client REA audit established a KP-Newcomb numerical convention, seconds handling, and a UI assertion of a 365.25-day dasha year. Coverage was partial. | Existing Newcomb correction retained. Additional settings-propagation fixes below; no copied proprietary prediction rules, complete backend identification or parity claim. |
| Astronomy Engine (our current dependency) | Official README describes a design target of approximately one arcminute and tests against external astronomy references. | Keep honest provenance. A small set of closer JPL comparisons is not a global one-arcsecond guarantee. |
| Astro-Seek | Automated access to the homepage returned HTTP 403. | Not inspected successfully; no stack/engine/prediction claims. |

Primary URLs (retrieved directly as text; no third-party scripts executed):

- https://www.astro.com/swisseph/swephinfo_e.htm
- https://www.drikpanchang.com/planet/position/planetary-positions-sidereal.html
- https://www.vedicastrologer.org/jh/
- https://www.vedicastrologer.org/jh/features.htm
- https://api.prokerala.com/docs
- https://api.prokerala.com/spec/astrology.v2.yaml
- https://raw.githubusercontent.com/cosinekitty/astronomy/master/README.md
- https://horoscopes.astro-seek.com/ (403)

Vaani evidence, exact scope and numerical constants are documented separately
in `kp-vaani-rea-audit.md`. A guessed Prokerala endpoint returned 404; the
comparison instead uses the actual YAML linked by its documentation shell.
An initial Drik FAQ URL returned 404; the positions page above returned 200.

## Fixes implemented after the comparison

1. A shared allowlisted KP settings normalizer prevents invalid options from
   silently selecting inconsistent conventions. Calculation revision isolates
   old chat histories.
2. Ruling Planets previously ignored selected ayanamsa. They now use it.
   Horary calculations and their ruling planets also receive selected options;
   asynchronous geocoding uses the submitted settings snapshot.
3. Birth/horary chat URLs and saved birth charts preserve settings. The separate
   KP tool now exposes selectors and preserves settings in AI handoff links.
   Saved-chart identity distinguishes coordinates/timezone/settings, keeps
   valid zero coordinates and supports legacy default-setting migration.
4. All seven chat languages expose a calculation-basis panel: UTC instant,
   timezone/offset, coordinates, engine, numerical ayanamsa, nodes, actual
   house method/fallback, calculation revision and dasha-year convention.
5. Private local JSON export includes numeric longitudes/JD and all five active
   dasha intervals as UTC instants. It makes no network request, includes no
   conversation or API keys, and explicitly warns that birth data are private.
   This does not mean that normal AI chat is offline.
6. Regression coverage checks settings propagation, saved-chart separation,
   zero coordinates, horary option snapshots, audit localization, download
   behavior and five-level interval metadata.

## Important remaining differences

- **Our dasha year remains 365.2425 days**, with IST display. Vaani's observed
  public UI states 365.25 days. This patch exposes, rather than silently changes,
  that difference. UTC interval export makes date-display comparisons possible.
  Neither convention establishes a prediction's truth. A future selectable year
  must propagate through every dasha, sensitivity, history and transit consumer.
- Our mean/true node implementation is not claimed to reproduce Swiss/Vaani
  nodes exactly. Small node and boundary differences remain possible.
- Swiss Ephemeris is not installed or activated. Any adoption needs a licensing
  decision and an independent, frame-matched reference suite over representative
  epochs/locations, including boundary cases, before changing the live engine.
- Prokerala or another paid API requires explicit approval, credentials,
  cost/rate-limit planning and consent before transmitting private birth data.
- KP-tool ordinary share URLs still rely on place resolution; chat links and
  AI handoff links carry coordinates. Historical timezone/place resolution
  remains a separate quality dependency, not solved by changing ephemeris.
- Prediction scoring, remedies and multiple-school agreement are not measured
  probabilities. No "world best", 100% accuracy or new success rate is claimed.
  Prospective/blinded evaluation is described in `prediction-evaluation.md`.

## Next engineering priorities

1. Consent-backed synthetic/reference chart matrix across UTC offsets, historical
   DST, polar fallback, cusp/sub-lord boundaries and epochs.
2. Choose a license-compliant high-precision independent reference; compare like
   frames, node modes, ayanamsa, houses, seconds and dasha year before migration.
3. Add selectable dasha-year conventions end-to-end with compatibility tests.
4. Evaluate interpretation on held-out consented events and publish actual
   outcomes/baselines, not fabricated confidence percentages.
