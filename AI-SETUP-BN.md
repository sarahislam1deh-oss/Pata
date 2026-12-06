# Pata AI Chat — এখন কোনো API key লাগবে না

আপনার Pata website-এর **Ask AI** chat এখন offline archive assistant হিসেবে কাজ করবে। এটি browser-এর ভিতরেই `data.js`-এর plant records search করে উত্তর দেয়। তাই আপনার লাগবে না:

- Google API key
- Cloudflare account
- Node.js
- Wrangler
- Server বা database

## কীভাবে কাজ করে

Chat গাছের নাম, Bangla নাম, Latin নাম, traditional use, part used, family, habitat এবং category দেখে matching record বের করে। যেমন প্রশ্ন করতে পারেন:

```text
Which plants are used for cough?
```

```text
নিম গাছের ব্যবহার কী?
```

```text
Which plants are found in forest?
```

```text
Tell me about turmeric
```

## GitHub Pages-এ চালু করার নিয়ম

1. Project-এর সব file GitHub repository-তে upload করুন।
2. `.nojekyll` file-টিও upload করুন।
3. GitHub repository-তে **Settings → Pages** খুলুন।
4. **Deploy from a branch** নির্বাচন করুন।
5. Branch হিসেবে `main` এবং folder হিসেবে `/ (root)` নির্বাচন করুন।
6. **Save** চাপুন।

এরপর website খুলে **Ask AI** section-এ প্রশ্ন করুন। Chat আলাদা করে connect করতে হবে না। `config.js` file-এ কোনো API key বা Worker URL বসাবেন না।

## Local test

আপনার computer-এ project folder থেকে `index.html` double-click করলেও site খুলবে। GitHub Pages-এ publish করার পরে chat একইভাবে কাজ করবে।

## গুরুত্বপূর্ণ সীমাবদ্ধতা

এটি live ChatGPT বা Gemini নয়। এটি এই archive-এর data ব্যবহার করা একটি ছোট rule-based assistant। Archive-এ কোনো তথ্য না থাকলে এটি জানাবে যে record পাওয়া যায়নি। এটি medical diagnosis, treatment বা dosage advice দেয় না।

## Plant data পরিবর্তন

Plant records `data.js` file-এ আছে। সেখানে data পরিবর্তন করে GitHub-এ push করলেই chat-এর উত্তরও নতুন data অনুযায়ী পরিবর্তিত হবে।

## নিরাপত্তা

এই offline version-এর জন্য কোনো secret দরকার নেই। তাই কোনো API key GitHub, `config.js`, HTML বা chat input-এ লিখবেন না।
