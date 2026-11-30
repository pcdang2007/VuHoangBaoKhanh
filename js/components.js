"use strict";

const portfolioPages = [];
const icons = {
  archive: '<path d="M12 5c-2.8-2.3-6.2-2.3-9-1v14c2.8-1.3 6.2-1.3 9 1 2.8-2.3 6.2-2.3 9-1V4c-2.8-1.3-6.2-1.3-9 1Zm0 0v14"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  brain: '<path d="M12 5a3 3 0 0 0-5.9.7A3.7 3.7 0 0 0 4.5 12a3.7 3.7 0 0 0 1.6 6.3A3 3 0 0 0 12 19a3 3 0 0 0 5.9-.7 3.7 3.7 0 0 0 1.6-6.3 3.7 3.7 0 0 0-1.6-6.3A3 3 0 0 0 12 5Zm0 0v14M8 9l-2 2m10-2 2 2"/>',
  leaf: '<path d="M20 4c-5 2-10 0-14 4s-3 8 0 10 7 2 10-1 4-8 4-13ZM3 21c2-4 6-7 11-9"/>',
  feather: '<path d="M20 4c-3-3-8-2-11 2-2 3-3 7-3 11 4 0 8-1 11-3h-5m8-10c2 2 2 5 0 7l-3 3M3 21 17 7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  person: '<circle cx="12" cy="8" r="3"/><path d="M5 20a7 7 0 0 1 14 0"/>',
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none"
    stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function registerPage(page) {
  portfolioPages.push(page);
}

function createPage(page, number) {
  const template = document.createElement("template");
  const id = `page-${number}`;
  const counter = String(number).padStart(2, "0");
  const total = String(portfolioPages.length).padStart(2, "0");
  const heading = page.cover ? "" : `
    <header class="slide__header">
      ${page.icon ? `<span class="slide__icon">${icon(page.icon)}</span>` : ""}
      <div class="slide__heading">
        <div class="slide__heading-line">
          <p class="slide__eyebrow">${page.part}</p>
          ${page.headingNote ? `<span class="slide__note">${page.headingNote}</span>` : ""}
        </div>
        <h2 class="slide__title" id="${id}-title">${page.title}</h2>
      </div>
      <div class="slide__meta">
        ${page.topic ? `<span class="tag tag--dark">${page.topic}</span>` : ""}
        ${page.meta ? `<span class="slide__metric" ${page.countWords ? "data-word-count" : ""}>${page.meta}</span>` : ""}
        <span class="slide__counter" aria-label="Page ${number} of ${portfolioPages.length}">${counter} / ${total}</span>
      </div>
      ${page.intro ? `<div class="slide__intro">${page.intro}</div>` : ""}
    </header>`;
  const footer = page.footer ? `
    <footer class="slide__footer">
      <span>Vu Hoang Bao Khanh · Student ID&#58; 2657010086</span>
      <span>${page.footer}</span>
    </footer>` : "";
  template.innerHTML = `
    <article class="slide slide--${page.layout}" id="${id}" aria-labelledby="${id}-title">
      ${heading}
      <div class="slide__body">${page.content}</div>
      ${footer}
    </article>`;
  const article = template.content.firstElementChild;
  if (page.countWords) {
    const words = article.querySelector("[data-count-text]").textContent.trim().split(/\s+/).length;
    article.querySelector("[data-word-count]").textContent = `${words} words · ${page.meta}`;
  }
  return article;
}

// Both reading records share the same structure. Each component supplies its own text.
function readingRecord({ photo, alt, source, type, level, reason, date, dateLabel, length, ease, wordCount, response, vocabulary }) {
  return `
    <div class="reading-layout">
      <div class="reading-layout__column">
        <img class="reading-layout__photo" src="image/${photo}.png" alt="${alt}" width="384" height="79">
        <section class="card card--record">
          <h3 class="card__eyebrow">A. My Choice</h3>
          <p><strong>Author / Source&#58;</strong> ${source}</p>
          <p><strong>Type&#58;</strong> ${type} <strong class="card__inline-label">Level&#58;</strong>${level ? ` ${level}` : ""}</p>
          <p><strong>Why I chose it&#58;</strong> ${reason}</p>
        </section>
        <section class="card card--record">
          <header class="card__header">
            <h3 class="card__eyebrow">B. My Reading Experience</h3>
            ${icon("clock")}
          </header>
          <dl class="reading-facts">
            <div class="reading-facts__row"><dt>Date read</dt><dd><time datetime="${date}">${dateLabel}</time></dd></div>
            <div class="reading-facts__row"><dt>Approx. length</dt><dd>${length}</dd></div>
            <div class="reading-facts__row"><dt>Ease</dt><dd>${ease}</dd></div>
            <div class="reading-facts__row"><dt>Interest</dt><dd><span aria-label="5 out of 5 stars">★★★★★</span></dd></div>
          </dl>
        </section>
      </div>
      <div class="reading-layout__column reading-layout__column--details">
        <section class="card card--response">
          <header class="card__header">
            <h3 class="card__eyebrow">C. Quick Reading Response</h3>
            <span class="tag">${wordCount} words · Target 60–80</span>
          </header>
          <p>${response}</p>
        </section>
        <section class="card card--vocabulary">
          <header class="card__header">
            <h3 class="card__eyebrow">D. Useful Language I Noticed</h3>
            <span class="card__annotation">${vocabulary.length} Vocabulary Items</span>
          </header>
          <div class="vocabulary">
            <table class="vocabulary__table" aria-label="Vocabulary from the reading">
              <thead><tr><th scope="col">Word</th><th scope="col">Context Meaning</th><th scope="col">Original Example</th></tr></thead>
              <tbody>${vocabulary.map(([word, meaning, example]) => `
                <tr><th scope="row">${word}</th><td>${meaning}</td><td>${example}</td></tr>`).join("")}
              </tbody>
            </table>
            <ul class="vocabulary__list" aria-label="Vocabulary from the reading">
              ${vocabulary.map(([word, meaning, example]) => `
                <li class="vocabulary__item">
                  <h4 class="vocabulary__word">${word}</h4>
                  <dl class="vocabulary__details">
                    <div><dt>Context meaning</dt><dd>${meaning}</dd></div>
                    <div><dt>Original example</dt><dd>${example}</dd></div>
                  </dl>
                </li>`).join("")}
            </ul>
          </div>
        </section>
      </div>
    </div>`;
}
