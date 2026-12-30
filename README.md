# HTML Cleaner & Markdown Converter

Pay-per-call HTML tools (x402, USDC). Currently in test mode.

- POST /html-clean `{"html": "..."}` $0.002
- POST /html-to-markdown `{"html": "..."}` $0.005
- POST /html-extract-links `{"html": "...", "base_url": "optional"}` $0.002

Never fetches web pages. Cleaned HTML is not guaranteed safe to display. Limit: 50,000 characters.
