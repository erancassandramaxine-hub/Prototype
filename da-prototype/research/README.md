# Official content collection

Collected on 5 December 2026 from the national Department of Agriculture public portal.

`../data/content.json` is the structured application dataset. `content-inventory.csv` lists imported metadata with source URLs. `sources.json` lists source pages. Original downloaded HTML and extracted text files are retained here for provenance. The imported material concerns public institutional content; the HCI paper is preserved separately in the workspace.

The dataset covers all seven named national service overview pages, the official office-link directory, publication links, downloadable forms, transparency categories, all fifteen issuance categories, mandate/history, public contact channels, five current homepage news releases and eight selected event-image records. Gallery records describe official DA photographs available for use within the portal. The separate gallery project is for before-and-after website screenshots, following the user's clarification.

Publication `year` values derive from the upload URL and are not independently verified publication dates. Verified download sizes come from the official Downloads page. Null sizes are deliberately unknown. Historical archives, regional website contents and linked PDF contents have not been exhaustively mirrored or audited. No live price feed or application system is represented by this dataset.

The news `paragraphs` and `body` fields preserve article text from the cited DA releases. Summaries are the opening paragraphs. `date` is the official published date. Each `image` points to an actual downloaded asset filename, with its exact source in `asset-manifest.json`.

All JPEG/PNG files were decoded to verify that image data and dimensions are valid. `news-image-map.json` and `gallery-image-map.json` retain exact official responsive-image URLs. The DA seal and header SVG are official identity assets.

DM Sans and Manrope Latin variable WOFF2 fonts are bundled under `../dist/assets/fonts/`. Their sources and license references appear in `font-manifest.json`; license text accompanies each font when available.
