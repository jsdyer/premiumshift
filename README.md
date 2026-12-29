# [Premium Shift](https://coolcode.ca/premiumshift/)

By Jeffrey Dyer

See how Alberta’s Care-First insurance estimates vary across drivers and motorcycles. Compare them with earlier market reports.

<!-- coolcode:guide -->
Compare the two 20-year-old passenger profiles, then try the motorcycle examples. Keep the market average separate from an individual estimate.
<!-- /coolcode:guide -->

## Sources and interpretation

See how the same driver and vehicle fare under two insurance systems, toggle annual or monthly amounts and compare differently experienced drivers. The market section keeps the historical figures from each report side by side.

[Alberta](https://www.alberta.ca/automobile-insurance-reform) says Care-First applies to accidents on or after January 1, 2027. The date does not predict when an individual premium changes. This independent adaptation uses selected factual values. No AIRB report is redistributed.

## Data and checks

The [September AIRB report](https://www.airbfordrivers.ca/wp-content/uploads/2026/09/Care-First-Premium-Impact-by-Profile-.pdf) compares Care-First filings with court-based premiums on standard rating profiles. Amounts are Canadian dollars. The private passenger estimate on page 2 is separate from the selected examples. Page 4 describes averaging geographic premiums within insurers and weighting companies by market share.

Six passenger examples use the printed endpoints on pages 4–5. The Tesla profile overrides the default CR-V vehicle and mileage. Annual change is the new amount less the previous amount. The percentage divides that change by the previous amount. The printed Tesla endpoints imply $901 instead of the $902 mentioned in the text. Monthly equivalents divide the amounts by 12 before rounding. For two motorcycles, page 9 explicitly describes increases despite a contradictory word in one sentence. We retain the stated percentages and do not derive dollar premiums.

During review we corrected the draft's insurance assumptions. The specific notes beneath the passenger table on printed page 12 and the motorcycle double asterisk on page 14 give these profiles $1 million of liability coverage, a $1,000 collision deductible and a $500 comprehensive deductible. The page 14 single asterisk applies to a different table.

The [AIRB annual market reports](https://www.airbfordrivers.ca/market-and-trends-reports/) contain both a reference year and the year before. The file market.json preserves the publisher's summary labels, figures from 2023–26 releases, direct source URLs and source fingerprints.

In [the market comparison](https://coolcode.ca/premiumshift/#market-reports), choose the 2026 report. Both figures come from its executive summary. The 2025 average of $1,903 is $152 (8.7%) above the 2024 figure of $1,751. Changes use the earlier year as the denominator and round to one decimal place. The driver profiles have their own assumptions and stay separate.

Select a premium year to compare the figures published for that year across editions. For 2024, the [2025 report](https://www.airbfordrivers.ca/wp-content/uploads/2026/06/2025-AIRB-Annual-Market-and-Trends-Report.pdf#page=4) showed $1,759. The [2026 report](https://www.airbfordrivers.ca/wp-content/uploads/2026/08/Annual-Market-Report-2026.pdf#page=4) showed $1,751. The $8 difference compares two publications covering the same year. The [General Insurance Statistical Agency](https://www.gisa.ca/Documents/View/2167#page=6) describes adjustments and resubmissions. The figures alone do not identify a specific correction or a change of method. With more than two editions the comparison uses the earliest and latest while showing all published amounts.

## Expand or customize

Run `python3 collect.py` with Python 3.10+ and curl. The collector checks the reviewed profile report's SHA-256, captures new versions of the public report directory's PDF links and records UTC checks. A changed profile PDF requires fresh review. Earlier captures remain intact. Check market.json against new annual editions, including the population, measurement period and coverage. Append the cited published amounts, source label, URL and checksum. For new profile examples, check the exact profile definitions, set vehicle and coverage overrides in collect.py, and add short labels in web/app.js. Keep a distinct class key for each profile number.

Use two consecutive premium years per report. Set the optional `summary_page` to the PDF page number of the figures when verified. New reports without a page number open at the beginning. Run `python3 build.py` offline to validate the active edition and regenerate web/data.js, web/profiles.csv and web/market.csv. Compare both annual and monthly examples plus a motorcycle index before deploying the reviewed web assets. No input or comparison leaves the browser.


## Build and publish

The website runs locally in the visitor's browser. Public files live in web/. The site's shared navigation and anonymous aggregate counters receive no selected values. The [public dataset](https://coolcode.ca/premiumshift/data.json) is a JSON export of the same values used for the display. See [the last successful check](https://coolcode.ca/premiumshift/status.json) for the UTC check time. Observation dates and report editions are separate.

Use Python 3.12 on Linux with curl, zoneinfo, Node 24 and the packages in requirements.txt if present. From a clean checkout run the following commands.

```sh
if test -f requirements.txt; then python3 -m pip install -r requirements.txt; fi
python3 scripts/sources.py
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

For an offline build use the committed evidence and run only python3 scripts/build.py. To add a source, extend the appropriate parser and its domain checks, register a new program in collection.json if necessary, and update build.py and web/app.js to handle both the older and expanded data. Run scripts/sources.py to validate the extraction and rebuild the export. Do not edit saved editions. Review new classifications and suppression flags, inspect the diff, run the tests and commit the validated data with the code.

The refresh workflow checks weekly at the UTC schedule in .github/workflows/refresh.yml. Its manual dispatch repeats the same check. Each validated run adds a dated receipt in checks/. An unrecognized edition, download error or failed test stops the workflow before the archive commit or Pages upload. The separate guard covers the collector and its own schedule. Update the hub operations inventory alongside any schedule change. Push main for GitHub Pages with Actions as the source. PRs only build and check. Never commit dist/.
