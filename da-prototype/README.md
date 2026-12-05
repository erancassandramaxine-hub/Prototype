# Department of Agriculture portal prototype

This static website implements the December 2026 DA HCI redesign. It uses plain HTML, CSS and JavaScript; the deployed website has no runtime dependency installation or backend requirement.

Run `node scripts/serve.mjs dist 4173` and open http://127.0.0.1:4173. All fonts and photographs are local assets. Opening `dist/index.html` directly also runs the interface.

`data/content.json` is the structured content source. Run `node scripts/build-content.mjs` after editing it. The public bundle is `dist/content.js`. `research/content-inventory.csv`, `sources.json`, `asset-manifest.json`, `source-verification.json` and `coverage.txt` describe provenance and coverage.

`research/study-baseline.json` transcribes the supplied paper’s aggregate findings. `research/findings-to-fixes.csv` connects them to changes and verification. The original paper and its raw survey workbook are not uploaded as website content.

The separate gallery is in the sibling `da-gallery` project. With both preview servers running, use `node scripts/verify.mjs` for the cross-site functional checks and `node scripts/audit.mjs` for automated WCAG 2.1 tagged checks. Their reports are saved in `research`. Test tooling uses installed Google Chrome via Playwright; dependencies can be installed with `npm.cmd ci` on Windows.

`screenshots` contains 60 redesigned viewport captures and 48 original viewport captures, plus available full-page captures. Two original mobile screens were rendered from the saved official HTML with official external assets after repeated live navigation timeouts. Their method is recorded in the capture report and in the gallery.

The screenshot and generated comparison folders are included in the local project ZIP and the separate gallery. They are excluded from the portal’s Git source to avoid uploading the same image archive twice.

Run `node scripts/assemble-gallery.mjs` to refresh the separate gallery’s screenshots and metadata, then `node scripts/write-report.mjs` for the printable comparison report and suggested Appendix D captions.

The contact form only validates and previews browser-local input. It does not transmit or save messages. All applications and current requirements use the linked official DA pages. This is an academic prototype rather than an official government portal.
