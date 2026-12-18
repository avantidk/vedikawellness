/** Tailwind is only used by the Health Classes pages. Run `npm run build` to regenerate classes/tailwind.css */
module.exports = {
  content: [
    './classes/engine.js', './classes/slides-extra.js', './classes/quiz.js', './classes/article.js', './classes/export.js',
    './classes/topics/*.json', './tools/templates/topic.html'
  ],
  theme: { extend: {} },
  plugins: []
};
