# KP verification report / browser PDF

Added 2026-12-23. This report is for comparing deterministic chart calculations
against another provider's PDF, not proving future predictions.

## User flow

1. Open `/kp-chat/`, enter the same birth details as the reference report,
   including seconds, coordinates/timezone and ayanamsa/node settings.
2. Create the chart and choose **Kundli report / PDF** next to Share.
   The separate `/kp/` tool also links to this report with the chosen input
   seconds, coordinates/timezone and settings preserved.
3. Inspect the dedicated preview. Choose **Print / Save as PDF**, then select
   the browser/system **Save as PDF** destination and A4. Browser headers and
   footers may be disabled. Only the report prints, not the full site or chat.
4. Android embedded WebViews may not implement `window.print`, or may expose
   a function that does nothing. Use **Download offline report**, open the
   downloaded HTML in a regular browser and choose Print / Save as PDF there.
   The download is HTML, not a file renamed to `.pdf`. It includes inline
   styles and vector charts, requires no assets/server, and uses no scripts.
5. Compare the two PDFs (or privately share both for comparison). There is no
   automatic OCR upload, match percentage or PDF-import tool in this feature.

Controls and instructions are localized in hi/en/hg/or/mr/gu/bn. The actual
report uses English table labels to make cross-provider comparisons consistent;
native-script names remain UTF-8 and use the browser's available fonts.

## Included sections

- Local date/time and exact UTC, place, coordinates/timezone, time quality,
  engine, JD, numeric ayanamsa, nodes, actual house method, calculation revision,
  dasha year and frozen dasha reference instant.
- KP bhava, whole-sign D1 and Chandra vector charts with unique SVG IDs.
- Nine planets and twelve cusps, numeric longitude, sign/DMS, sign lord,
  star lord, sub lord and sub-sub lord, house/retrograde where appropriate.
- Birth/cast-time Ruling Planets and A–D house significators.
- D9 and D10 positions/ascendants; not all sixteen vargas.
- Five active dasha intervals with IST and UTC boundaries, the first nine
  Mahadashas and each retained Bhukti, plus Antara/Sookshma/Prana tables under
  the currently active parents. Intervals start inclusive, end exclusive;
  the first retained period at each level may be clipped to birth.
- Comparison checklist and explicit convention/uncertainty cautions.

For natal charts the dasha reference instant is captured when the chart is
calculated. Horary keeps the supplied casting instant and is explicitly marked
as horary, not a birth chart. Reports are immutable snapshots; re-open after
changing/rebuilding a chart. Pending/stale/failed charts cannot export an old
report. Editing inputs closes any old preview.

Unknown birth time gets a prominent noon-reference warning. Ascendant-dependent
charts, cusps, ruling planets, significators, divisional charts and dasha tables
are withheld, not presented as verifiable exact values. Reference planetary
positions remain labeled uncertain. Equal-house polar fallback remains visible.

## Privacy and implementation

`assets/js/kp-report.js` builds a report-only snapshot, escapes user-controlled
text, renders printable HTML, and opens a native dialog with an older-browser
fallback. Print styles isolate that direct body child, restore regular UI on
close, repeat table headings and avoid splitting individual rows. The print
dialog stays open as a preview after printing/cancellation, so the user can
download or return to the chart without losing state.

There is no report network request, AI call, persistence or uploaded reference
PDF in the report generator. Normal chart-place resolution and AI chat remain
online features. Report filenames are generic; files still contain private
birth details and must be shared deliberately. Temporary download URLs and
anchors are cleaned up. Download errors and unsupported print APIs show
localized instructions. A silent WebView print no-op cannot be detected
reliably; the offline fallback is always available.

`kpDasha` now returns its existing Antara/Sookshma/Prana arrays; calculation
formulas/defaults are unchanged. No default year is switched to force matching:
this site retains 365.2425-day years and IST display. The previously inspected
Vaani public UI asserted 365.25 days; the actual reference PDF's settings must
still be checked. Decimal places are export precision, not a global ephemeris
accuracy bound. PDF matching does not validate interpretation or prediction.

## Validation

- `node scripts/test-report.mjs`: immutable synthetic sources, complete timeline
  boundaries, charts/tables, native text escaping, unknown-time/polar/horary
  warnings, local print/HTML download, cleanup, focus restoration and fallback.
- `node scripts/test-chat.mjs`: live chart-to-report seconds/settings/reference
  snapshot, no network request, invalidation, no-time and horary handoff.
- `node scripts/test-jyotish.mjs`: `/kp/` report link preserves seconds, settings
  and zero coordinates without changing the AI link.
- `node scripts/test-regional.mjs`: report controls/scripts on all seven chats
  and entry links on all three fully supported KP tool languages.
- Build and full regression suite before deployment. Tests simulate browser
  APIs; they do not claim a physical Android print dialog or real PDF page layout
  was exercised. The user must confirm native PDF save on their device.
