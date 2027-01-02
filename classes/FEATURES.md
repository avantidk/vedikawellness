# Health Classes: features every topic gets

All of this lives in shared files. A topic file only holds content.

| File | What it does |
|---|---|
| `classes/engine.js` | Slide renderer (all slide types), navigation, language toggle, themes, motion backgrounds, present mode, owner editing |
| `classes/slides-extra.js` | Interactive widgets (food label set `fl-*`: 3D pack, servings slider, order game, front/back reveal, What’s Inside embed, pack checker, adverts, news; poll, artery, lipid checker, waist check, oil counter, challenge QR) |
| `classes/article.js` | Article view, built automatically from the slides |
| `classes/quiz.js` | 5-question quiz, confetti, score ring, explanations, progress |
| `classes/export.js` | HTML, PDF and PowerPoint downloads |
| `classes/classes.css` | Master style (all looks, effects, print rules) |
| `classes/hub.css`, `hub.js` | Index page: search, category chips, progress |

## Every topic has
- English and Hindi, switchable at any time
- Slides view and Article view (toggle at the top)
- Design & FX panel: theme, colours, font, background motion, text animation
- Download as PDF, PowerPoint or a single HTML file
- Present (full screen) mode, keyboard and swipe navigation
- A 5-question practice quiz at the end, with celebration on a right answer and an explanation on a wrong one
- Saved progress and best score (in the reader's browser only)
- Link to the next class

## Add a new topic
1. Copy `classes/topics/protein.json` to `classes/topics/<new-slug>.json` and change the content.
   The file name must match `"slug"`. Keep exactly 5 quiz questions.
2. Run `npm install` (first time only), then `npm run build`.
3. Commit and push. The index, topic page, sitemap and styles are regenerated.

## Owner editing
Open any topic with `?edit=1` at the end of the address. You can edit text, add or remove slides, change
layouts and photos. Use "Save topic" to download a JSON file with the same shape as the topic file, then
replace the file in `classes/topics/` and rebuild.

## Add a new look or feature for all topics
Change the shared file once (`engine.js`, `classes.css`, ...) and rebuild. Every topic gets it.
