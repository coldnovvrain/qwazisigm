# qwazisigm — instructions for AI agents

This file is read by AI agents working in this folder. If the user says “qwazisigm”, they mean this
site.

## What this is

A static, English-language study site with 40 lectures: 20 on AI and machine learning, 20 on
programming and systems, plus a searchable glossary. No build step, no server, no external
dependencies. It opens by double-clicking `index.html` and is published on GitHub Pages.

Live: https://coldnovvrain.github.io/qwazisigm/
Repository: https://github.com/coldnovvrain/qwazisigm

## Structure

```
index.html                  home: course cards and generated lecture lists
ai/                         20 AI lectures, 01-… to 20-…
programming/                20 programming lectures, 01-… to 20-…
glossary.html               searchable glossary with anchors
assets/style.css            pink pixel-styled layout
assets/site.js              catalogue, header/nav, prev-next, read tracking, Shikamaru
assets/cat.svg              pixel cat
assets/shikamaru.svg        pixel Shikamaru
```

The catalogue in `assets/site.js` is the source of truth for lecture slugs and titles. It renders
the home page, breadcrumbs and prev/next links.

## Rules

1. **English only on the site.** All visible text, headings, code comments and glossary entries are
   in English.
2. **No tests, quizzes or checkboxes.** Lectures only. Do not add test pages or progress bars.
3. **No “advanced” or “deep dive” labels in titles.** Just name the topic.
4. **No external dependencies:** no CDNs, web fonts, analytics or third-party scripts.
5. **Style:** light pink palette, pixel cat and Shikamaru, large rounded cards. Keep the existing
   look.
6. **Lecture format:** why it matters → core explanation with examples → common mistakes →
   “Key takeaways” → glossary term links.
7. **New lecture:** add the HTML file, then add its slug and title to the matching course array in
   `assets/site.js` at the same index. Update the glossary if you introduce a new term.
8. **Word translation:** `assets/translate.js` lets readers click any word in a lecture or glossary
   entry to see a Russian translation. It uses the bundled `assets/dictionary.js`; keep it offline
   and do not highlight or wrap the page text.
9. **Deployment:** commit and `git push`. GitHub Pages rebuilds automatically. No build command.

## Privacy

- The site and repository are public. Never add secrets, tokens or personal data.
- Reading progress is stored only in `localStorage` in the reader's browser.
- The site is independent of `Baranavichy-AI` and must not be mentioned there.

## How to respond

Reply to the user in Russian, briefly and to the point. Do not repeat this file back to them.
