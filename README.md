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

## How the offline chat works

The chat is a small rule-based assistant, not a live online AI model. It searches the plant records in `data.js` and returns relevant archive information. It understands plant names and common topics such as cough, skin, digestion, diabetes, memory, fever, pain and urinary use. It also supports Bangla plant names and simple Bangla questions.

This design avoids exposing an API key and works on GitHub Pages without any server setup. It is intentionally limited to the archive and does not diagnose, prescribe doses or promise cures.

The `worker` folder is retained as an optional future upgrade path, but it is not needed for the current chat.

## Edit plant data

Each plant is one line in `data.js`. After editing, commit and push the file to GitHub. No build command is required.
