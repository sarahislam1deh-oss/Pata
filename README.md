# Pata: Bangladesh's Medicinal Plant Archive

A plain HTML, CSS and JavaScript site. It has no build step and is ready for GitHub Pages.

## What is already included

- A bilingual medicinal-plant archive, atlas, quiz and quotes section.
- An **Ask Brikkho-AI** chat page that answers from the archive records.
- A safe Cloudflare Worker proxy so the site's Google AI key is not exposed in the browser.
- Archive-only fallback mode if AI has not been connected yet.

## Publish the website on GitHub Pages

1. Create a new GitHub repository. For a project site, a name such as `pata-archive` is fine.
2. Upload **everything inside this folder**, including the hidden `.nojekyll` file and the `worker` folder.
3. Commit the files to the `main` branch.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then press **Save**.
6. GitHub will show the website address. A project site normally looks like:
   `https://YOUR-GITHUB-NAME.github.io/pata-archive/`

The site works without a build command. If you update `config.js`, wait a minute and refresh the page with Ctrl+Shift+R.

## বাংলা setup guide

সহজ বাংলায় AI chat চালু করার নিয়ম: [AI-SETUP-BN.md](AI-SETUP-BN.md)

## Connect the AI chat securely (recommended)

A GitHub Pages site cannot safely store a private AI key: every visitor can read browser files. The included Cloudflare Worker keeps the key private and forwards only the chat request.

### A. Create a Google AI Studio key

1. Open [Google AI Studio API keys](https://aistudio.google.com/apikey).
2. Create or copy an API key. Keep it private. Do not put it in `config.js`, GitHub, or this repository.

### B. Deploy the Worker

You need a free Cloudflare account. On your computer, install Node.js if it is not already installed, then open a terminal in the `worker` folder:

```bash
npm install -g wrangler
wrangler login
```

Edit `worker/wrangler.toml` and replace `YOUR-USERNAME` with the GitHub username in your Pages address. Keep only the origin, without the repository path:

```toml
ALLOWED_ORIGINS = "https://YOUR-USERNAME.github.io"
```

For a custom domain, use that origin too. Multiple origins can be separated by commas.

Now save the Google key as a Cloudflare secret and deploy:

```bash
wrangler secret put GEMINI_API_KEY
wrangler deploy
```

When asked for the secret, paste the Google AI Studio key. `wrangler deploy` prints a URL ending in `.workers.dev`; copy that URL.

You can test the Worker before connecting the site by opening this in a browser:

```text
https://YOUR-WORKER-URL.workers.dev/health
```

It should return JSON containing `"ok":true`.

### C. Connect the Worker to the website

Open the root `config.js` file and paste the Worker URL into `proxy`:

```js
window.PATA_AI = {
  proxy: "https://YOUR-WORKER-URL.workers.dev",
};
```

Commit and push `config.js` to GitHub. Refresh the GitHub Pages site and open **Ask AI**. The personal API-key form will disappear when the secure Worker is connected.

## If you do not want to deploy a Worker yet

The site still works. Visitors can open **Ask AI**, expand **Connect Gemma (free)**, and enter their own Google AI Studio key. That key is stored only in their browser and is sent directly to Google. Without a key, the guide provides archive search results but does not generate a full AI response.

## Important safety note

Brikkho-AI is a cultural archive guide, not a doctor. It must not diagnose conditions, prescribe doses, or promise cures. The site's text deliberately repeats this limitation.

## Edit the plant data

Each plant is one line in `data.js`. The format is documented by the fields used in `app.js`. After editing, commit the file to GitHub; no build step is required.
