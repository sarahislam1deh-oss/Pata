# Secure Gemma proxy for Pata

This Cloudflare Worker keeps the Google AI Studio key off the GitHub Pages site. Deploy it once, then put its public URL in the root `config.js` file.

## Deploy

From this folder:

```bash
npm install -g wrangler
wrangler login
```

Edit `wrangler.toml` and replace `YOUR-USERNAME` with the origin of your GitHub Pages site, for example:

```toml
ALLOWED_ORIGINS = "https://nasir-example.github.io"
```

Do not add `/pata-archive` to this value. The browser sends the origin only. For more than one site, separate origins with commas.

Store the key as a secret. Never write it into `worker.mjs`, `wrangler.toml`, `config.js`, GitHub, or a public issue:

```bash
wrangler secret put GEMINI_API_KEY
wrangler deploy
```

Copy the `.workers.dev` URL printed by Wrangler. Test it by opening:

```text
https://YOUR-WORKER-URL.workers.dev/health
```

A successful test returns JSON with `"ok":true`.

## Connect the site

In the parent folder, edit `config.js`:

```js
window.PATA_AI = {
  proxy: "https://YOUR-WORKER-URL.workers.dev",
};
```

Commit and push that file to GitHub Pages. The website will then use the Worker automatically, and visitors will not see the key form.

## Limits

The Worker allows 20 questions per visitor per 10-minute window on a best-effort basis. This is a small public-site safeguard, not a complete abuse-prevention system. If the site becomes popular, add stronger Cloudflare rate limiting or authentication.
