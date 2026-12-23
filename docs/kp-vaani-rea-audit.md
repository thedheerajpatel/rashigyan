# KP Vaani public-client compatibility audit

Date: 2026-12-23. This is an interoperability investigation, not an endorsement,
claim of complete product parity, or validation of astrological predictions.

## Scope and method

- Official REA repository checked out at `../rea`, revision
  `d497a2bbf4614c8db67a562298230e7a03cdf984`.
- The separately installed published `rea-agents@7.2.0` CLI performed the analysis.
  Repository documentation and installed runtime are distinct versions.
- Only five unauthenticated JavaScript assets referenced by KP Vaani's public
  home page were downloaded. They were treated as inert text, not executed.
  No login, paid feature, hidden API call, account credential or private birth
  details were used for this public-client inspection.
- Command: `rea analyze-javascript-application <downloaded-assets-directory>
  --semantic-analysis structure-only --max-heap-mb 256
  --analysis-timeout-ms 60000 --detail complete --json`.
- Result: five JavaScript files parsed, zero parse failures, 108719 AST nodes
  visited, 262 static findings. Graph coverage is **partial**. These counts
  measure syntax inspection, not prediction validity or completeness.
- REA evidence ID:
  `ev_4e8419e6fa83633e0d2fa7154e6bffb2c86b049f23163e0f9fcdc84fc3d2bc27`.
- An initial attempt to use `--evidence_output` failed at file export, despite
  completed analysis. Re-running with complete JSON on stdout succeeded. Do not
  describe the first invocation as a successful evidence-bundle export.
- Session-local source downloads, download manifest and complete REA evidence
  are under `$TMPDIR/vaani-public-audit/`. This directory is temporary and is not
  an application dependency. Third-party bundles are not copied into our site.

## Observed facts

1. The public astronomy asset labels a `kp-newcomb` option and computes its
   ayanamsa using this numerical convention (degrees):

   `23.760544965978113 + (JD - 2451545) / 365.25 * 50.29474398021602 / 3600`

2. The public local-natal module converts an explicitly supplied date, time and
   timezone offset into a UTC instant. Its five-character time branch appends
   zero seconds; an already supplied seconds component is retained. Its chart
   metadata labels the house system `Placidus`.
3. The chart UI explicitly describes five dasha levels computed locally using
   a `365.25-day year`. This is an observed UI assertion, not independent
   verification of every dasha computation or report-generation path.
4. Static inspection of the astronomy asset finds several matching coefficient
   sequences and body enumeration patterns in the project's existing
   `astronomy-engine` package. This supports **shared library ancestry** as an
   inference; it does not identify the exact deployed library version, prove
   that all paths use it, or establish backend dependencies.

REA supplied the inert syntax inventory and partial graph. The numerical
observations above were then checked directly in the selected text; they are
not claims that REA independently recognized or certified an astrology model.

## Change in this project

The prior default KP-Newcomb implementation was a Lahiri-minus-constant
approximation. It is replaced by an independently expressed epoch/precession
calculation using the observed public compatibility convention, applied at
every Julian date. No offset is fitted to a user's chart.

Old and Straight modes retain their previous calculations. Changing the
sidereal zero-point changes planetary and cusp longitudes, may change boundary
lords and changes the Moon-based dasha balance. Tests cover five public
Julian-date points spanning 1900–2100 and preserve legacy-mode behavior. These
are compatibility regression checks, not independent astronomical fixtures.
The separate NASA/JPL tropical-longitude fixtures are unchanged.

KP Chat adds a calculation revision to its serialized settings. Existing
pre-correction chat histories therefore do not silently reappear as if they
were interpretations of the corrected chart. Saved birth inputs remain intact
and can be recalculated.

## Unresolved

- Exact reference books, editions, interpretation rules and AI prompts.
- Whether a licensed integration API or SDK exists. No private endpoint was
  invoked, and an observed local calculation is not evidence of an API offer.
- Exact astronomy-library version and any Swiss Ephemeris backend use. The
  current evidence does **not** justify installing Swiss Ephemeris merely to
  imitate KP Vaani.
- Whether the uploaded PDF was generated with this same current client build.
- Node-mode, dasha boundary display/rounding and report-generation conventions
  across every route, plus gemstone and prediction-rule parity.

No proprietary UI implementation, prediction text, authentication mechanism or
paid-access logic is integrated into this project. This work does not claim
permission to redistribute the inspected assets or guaranteed predictions.

## Public-source provenance

Sources were retrieved without authentication on 2026-12-23. Asset URLs may
change with subsequent deployments.

| Source URL | Bytes | SHA-256 |
| --- | ---: | --- |
| `https://kpvani.com/assets/astronomy-B-lGENcG.js` | 54239 | `d4a4a3cd2b6bce79aecf220edd952fa9a071f80fa6082f01617a9dc6aca0fcb2` |
| `https://kpvani.com/assets/ChartResult-DjLuy0yw.js` | 351236 | `579586eae720530264c052de6f9525ba12f3da0ded68b1571a45c03f3fd44869` |
| `https://kpvani.com/assets/basic-data-CLMWgo_A.js` | 3465 | `efcf29922b276375077f02e664efc5d55857d47342c55cb2a95546f31c483a0c` |
| `https://kpvani.com/assets/natal.local-Bdt2EXQZ.js` | 2852 | `734c9fd22b80881827aae892e059d675fefc56667496082923c357f8e0883666` |
| `https://kpvani.com/assets/retrograde-8w3PquCE.js` | 142 | `c2ff6c3e2a41a5dae881b00c1e8574a373d2cc7eda7cafd38d9686057a1a1344` |

The uploaded personal report and chart-specific comparisons stay outside this
repository and deployment assets. Neither birth data nor report images are
included as public regression fixtures.
