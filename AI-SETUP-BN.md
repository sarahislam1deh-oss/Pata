# GitHub Pages-এ Pata AI Chat চালু করার সহজ নিয়ম

## গুরুত্বপূর্ণ কথা

GitHub Pages শুধু static website চালায়। এখানে Google বা Gemini API key রাখা নিরাপদ নয়, কারণ website-এর সব JavaScript file visitor দেখতে পারে। তাই API key website-এর ভিতরে দেওয়া যাবে না।

এই project-এর `worker` folder-এ একটি Cloudflare Worker আছে। এটি API key গোপন রাখে এবং website-এর chat request Google AI-তে পাঠায়। Visitor কখনও API key input করবে না।

## ধাপ ১: Google AI Studio key তৈরি করুন

1. [Google AI Studio API key page](https://aistudio.google.com/apikey) খুলুন।
2. একটি API key তৈরি বা copy করুন।
3. এই key GitHub, `config.js`, `worker.mjs` বা chat box-এ লিখবেন না।

## ধাপ ২: Cloudflare Worker deploy করুন

একটি free Cloudflare account তৈরি করে আপনার computer-এ Node.js install করুন। তারপর project-এর `worker` folder-এ terminal খুলে চালান:

```bash
npm install -g wrangler
wrangler login
```

এরপর `worker/wrangler.toml` file খুলে এই line-এ আপনার GitHub username বসান:

```toml
ALLOWED_ORIGINS = "https://আপনার-username.github.io"
```

যদি repository-র নাম `pata-site` হয়, তবুও repository path লিখবেন না। শুধু domain origin লিখবেন। যেমন:

```toml
ALLOWED_ORIGINS = "https://nasir86.github.io"
```

এখন key-টি secret হিসেবে save করুন:

```bash
wrangler secret put GEMINI_API_KEY
```

প্রশ্ন করলে Google AI Studio key paste করুন। তারপর Worker deploy করুন:

```bash
wrangler deploy
```

শেষে Wrangler একটি URL দেবে, যেমন:

```text
https://pata-gemma-proxy.your-name.workers.dev
```

## ধাপ ৩: Worker test করুন

Browser-এ Worker URL-এর শেষে `/health` যোগ করে খুলুন:

```text
https://আপনার-worker-url.workers.dev/health
```

`{"ok":true}` দেখা গেলে Worker ঠিকমতো চালু হয়েছে।

## ধাপ ৪: Website-এর সঙ্গে connect করুন

Project-এর root folder-এ `config.js` খুলুন:

```js
window.PATA_AI = {
  proxy: "https://আপনার-worker-url.workers.dev",
};
```

এখানে আপনার আসল Worker URL বসান। Google API key এখানে বসাবেন না।

এরপর GitHub-এ `config.js` commit/push করুন। কিছুক্ষণ পরে GitHub Pages website refresh করুন এবং **Ask AI** খুলে প্রশ্ন করুন।

## GitHub Pages publish করার নিয়ম

1. Project-এর সব file GitHub repository-তে upload করুন।
2. `.nojekyll` file-টিও upload করুন।
3. GitHub repository-তে **Settings → Pages** খুলুন।
4. **Deploy from a branch** নির্বাচন করুন।
5. Branch হিসেবে `main` এবং folder হিসেবে `/ (root)` নির্বাচন করুন।
6. Save চাপুন।

## যদি এখনই Worker deploy না করেন

Website-এর archive, atlas, quiz এবং অন্য সব অংশ কাজ করবে। AI chat matching archive records দেখাবে, কিন্তু full AI answer দেবে না। Visitor-এর কাছে API key চাওয়া হবে না।

## নিরাপত্তা

API key কখনও এসব জায়গায় লিখবেন না:

- `config.js`
- `app.js`
- GitHub repository
- HTML file
- Chat input
- Public screenshot বা message

শুধু Cloudflare Worker secret হিসেবে রাখবেন।
