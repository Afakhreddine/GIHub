import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import App from '../src/App.jsx';

async function renderLecture(slug, { showQuiz = false } = {}) {
  const dom = new JSDOM('<div id="root"></div>', { url: `https://mygihub.com/schedule?lecture=${slug}` });
  const previous = { window:globalThis.window, document:globalThis.document, fetch:globalThis.fetch, IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.fetch = async () => Response.json({ error:'Not signed in' }, { status:401 });
  const root = createRoot(dom.window.document.getElementById('root'));
  try {
    await act(async () => { root.render(<App initialActive="schedule" />); });
    if (showQuiz) {
      const button = [...dom.window.document.querySelectorAll('button')].find(item => item.textContent.includes('Show Topic Quiz'));
      assert.ok(button, `${slug} quiz button should be visible`);
      await act(async () => { button.dispatchEvent(new dom.window.MouseEvent('click', { bubbles:true })); });
    }
    return dom.window.document.body.textContent;
  } finally {
    await act(async () => root.unmount());
    Object.assign(globalThis, previous);
    dom.window.close();
  }
}

test('December lecture panels show approved readings and completed quizzes only where source PDFs were audited', async () => {
  const hasGuidelines = new Set(['mash-masld', 'acute-liver-failure', 'gi-tract-cancers-screening']);
  const hasArticles = new Set(['mash-masld', 'gi-tract-cancers-screening']);
  for (const slug of ['mash-masld', 'acute-liver-failure', 'guyana-recap', 'gi-tract-cancers-screening', 'liver-board-review', 'fellow-research-qi-update']) {
    const text = await renderLecture(slug);
    if (hasGuidelines.has(slug)) assert.doesNotMatch(text, /No approved guidelines yet/, slug);
    else assert.match(text, /No approved guidelines yet/, slug);
    if (hasArticles.has(slug)) assert.doesNotMatch(text, /No approved articles yet/, slug);
    else assert.match(text, /No approved articles yet/, slug);
    if (hasGuidelines.has(slug)) {
      assert.doesNotMatch(text, /A source-based topic quiz has not been completed and approved yet/, slug);
      assert.match(text, /Show Topic Quiz/, slug);
      const quizText = await renderLecture(slug, { showQuiz:true });
      assert.match(quizText, /Question 1 of 10/, slug);
      assert.match(quizText, /TOPIC QUIZ/, slug);
    } else {
      assert.match(text, /A source-based topic quiz has not been completed and approved yet/, slug);
      assert.doesNotMatch(text, /Show Topic Quiz/, slug);
    }
  }
});
