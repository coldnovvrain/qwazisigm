# qwazisigm

A personal study site: 20 lectures on AI and machine learning, 20 lectures on programming and
systems, and a searchable glossary. Static HTML, CSS and a little JavaScript. No build step, no
server, no external fonts or analytics.

Live site: **https://coldnovvrain.github.io/qwazisigm/**

## Structure

```
index.html                     home: course cards, lecture lists, reading progress
ai/                           20 AI lectures
  01-introduction-to-ai-and-ml.html
  ...
  20-mlops-and-production-ai.html
programming/                  20 programming lectures
  01-how-programs-run.html
  ...
  20-production-operations.html
glossary.html                 searchable glossary, 130+ terms
assets/style.css              pink pixel-styled layout
assets/site.js                catalogue, navigation, reading progress, Shikamaru
assets/cat.svg                pixel cat
assets/shikamaru.svg          pixel Shikamaru
```

There are no quizzes or test pages. The site is lectures only.

## Adding or editing a lecture

1. Create or edit an HTML file in `ai/` or `programming/`.
2. Use the existing lecture template: `data-course`, `data-n`, `.lecture`, `.kicker`, `.lead`,
   sections, `.takeaways`, `.terms`, and `<div id="lecture-footer"></div>`.
3. If the lecture is new, add its slug and title to the matching `lectures` / `titles` array in
   `assets/site.js` at the same index. The home page and prev/next links are generated from it.
4. Keep the site in English.
5. Commit and push. GitHub Pages rebuilds automatically in 1–2 minutes.

## Lecture style

- Start with why the topic matters.
- Explain concepts in plain English, with concrete examples, code or tables.
- Include common mistakes.
- End with a short "Key takeaways" box and links to glossary terms.
- Aim for 600–1,000 words of dense, useful content, not filler.

## Word translations

Click any English word in a lecture or glossary entry to see a Russian translation in a small
popover. The page text is not changed or highlighted. The dictionary lives in
`assets/dictionary.js`, is loaded only on the first click and requires no network requests.

Translation data is derived from [@langle/en-ru](https://www.npmjs.com/package/@langle/en-ru)
(CC BY-SA 4.0, Wiktionary contributors) with manual technical additions.

## Reading progress

The "Mark as read" button stores a lecture id in `localStorage`. Nothing is sent to a server.
Progress is per browser and per device.

## Privacy

- The repository and site are public: anyone with the link can read them.
- Do not add personal data, secrets, tokens or private notes.
- Reading progress stays in the browser.
- The site is independent of the `Baranavichy-AI` project and is not mentioned there.
