# Pata: Bangladesh's Medicinal Plant Archive

A plain HTML, CSS and JavaScript site ready for GitHub Pages. There is no build step.

## Included

- Bilingual medicinal-plant archive, atlas, quiz and quotes.
- **Brikkho-AI**, an offline archive assistant that works directly in the browser.
- Plant-based answers from `data.js`: names, traditional uses, parts used, families, habitats and ranges.
- No API key, Node.js, Cloudflare Worker, server or database is required for the chat.

## Publish on GitHub Pages

1. Upload everything in this folder to your GitHub repository, including `.nojekyll`.
2. Open **Settings → Pages**.
3. Select **Deploy from a branch**.
4. Select branch `main` and folder `/(root)`.
5. Press **Save**.

The site will then work as a static GitHub Pages website. The chat is already included; no `config.js` change is needed.

## How Brikkho-AI works on GitHub Pages

Brikkho-AI supports three modes while keeping API keys out of your public GitHub repository:

1. **Built-in offline archive mode (default):** Works immediately on GitHub Pages with no API key or server by matching questions against `data.js`.
2. **Live AI via Cloudflare Worker (recommended for public visitors):** Deploy `worker/worker.mjs` with your `GEMINI_API_KEY` stored as a Cloudflare secret (`wrangler secret put GEMINI_API_KEY`), set your GitHub Pages origin in `worker/wrangler.toml`, and paste the `.workers.dev` URL into `config.js` (`proxy: "https://..."`). See `worker/README.md`.
3. **Live AI via browser key:** Visitors can open **Connect live AI (Gemini / Gemma)** on the Ask AI tab and paste a Google AI Studio key into their own browser (`localStorage`). Never commit an API key to `config.js` or GitHub.

## Edit plant data

Each plant is one line in `data.js`. After editing, commit and push the file to GitHub. No build command is required.
