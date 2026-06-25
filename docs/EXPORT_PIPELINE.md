# Export Pipeline

The system supports exporting the generated HTML report to native PDF and DOCX.

## PDF Export
- Leverages **Puppeteer** running in an edge/serverless function.
- Injects CSS styles directly into the headless browser.

## DOCX Export
- Leverages `html-docx-js` or raw XML building via `docx` library.
- Fetches remote images via a secure fetch wrapper (`ssrfProtection.js`), converts them to base64, and embeds them into the DOCX bundle.
