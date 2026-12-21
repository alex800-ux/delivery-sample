const newspaper = document.querySelector('#newspaper');
const cover = document.querySelector('#cover');
const spread = document.querySelector('#spread');
const hint = document.querySelector('#hint');
const toggleViewButton = document.querySelector('#toggle-view');
const fullscreenButton = document.querySelector('#fullscreen');
const editSourcesButton = document.querySelector('#edit-sources');
const desk = document.querySelector('.desk');
const sourcesDialog = document.querySelector('#sources-dialog');
const sourcesForm = document.querySelector('#sources-form');
const sourcesFields = document.querySelector('#sources-fields');
const resetSourcesButton = document.querySelector('#reset-sources');
const cancelSourcesButton = document.querySelector('#cancel-sources');
const storageKey = 'old-newspaper-sources-v1';

let originalData;
let data;
let sourceOverrides = readOverrides();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[character]);
}

function safeUrl(value) {
  if (!value) {
    return '#';
  }
  try {
    const url = new URL(value, window.location.href);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

function readOverrides() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}');
  } catch {
    return {};
  }
}

function saveOverrides() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(sourceOverrides));
  } catch {
    return;
  }
}

function copyData(value) {
  return JSON.parse(JSON.stringify(value));
}

function applyOverrides() {
  const nextData = copyData(originalData);
  nextData.articles.forEach(article => {
    const override = sourceOverrides[article.id];
    if (override) {
      article.source = { ...article.source, ...override };
    }
  });
  return nextData;
}

function displayDate() {
  if (data.date) {
    return data.date;
  }
  return new Date().toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function sourceLink(article) {
  const source = article.source || {};
  return `<a href="${escapeHtml(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.name || 'Источник')}</a>`;
}

function renderCover() {
  const [lead, ...rest] = data.articles;
  cover.innerHTML = `
    <header class="masthead">
      <div class="issue-line">
        <span>${escapeHtml(data.issue)}</span>
        <span>${escapeHtml(displayDate())}</span>
        <span>${escapeHtml(data.edition)}</span>
      </div>
      <h1>${escapeHtml(data.masthead)}</h1>
      <p class="tagline">${escapeHtml(data.tagline)}</p>
    </header>
    <article class="cover-lead">
      <p class="category">${escapeHtml(lead.category)}</p>
      <h2>${escapeHtml(lead.title)}</h2>
      <p class="deck">${escapeHtml(lead.excerpt)}</p>
    </article>
    <div class="cover-headlines">
      ${rest.slice(0, 3).map(article => `
        <article>
          <p class="category">${escapeHtml(article.category)}</p>
          <h3>${escapeHtml(article.title)}</h3>
          <p>${escapeHtml(article.excerpt)}</p>
        </article>
      `).join('')}
    </div>
    <footer class="cover-footer">
      <span>${escapeHtml(data.footerNote)}</span>
      <button class="open-button" type="button" data-action="open">Развернуть газету</button>
    </footer>
  `;
}

function renderArticle(article, lead = false) {
  const body = lead
    ? `<div class="columns">${article.body.map((paragraph, index) => `<p class="${index === 0 ? 'dropcap' : ''}">${escapeHtml(paragraph)}</p>`).join('')}</div>
       <blockquote>${escapeHtml(article.quote || article.excerpt)}</blockquote>`
    : `<p>${escapeHtml(article.excerpt)}</p>`;
  return `
    <article class="article ${lead ? 'lead-article' : ''}">
      <p class="category">${escapeHtml(article.category)}</p>
      <h2>${escapeHtml(article.title)}</h2>
      <p class="deck">${escapeHtml(article.excerpt)}</p>
      ${body}
      <p class="source">Источник: ${sourceLink(article)}</p>
    </article>
  `;
}

function renderSources() {
  return `
    <section class="sources-list">
      <h3>ИСТОЧНИКИ</h3>
      <ol>
        ${data.articles.map(article => `<li>${sourceLink(article)}<span> — ${escapeHtml(article.title)}</span></li>`).join('')}
      </ol>
    </section>
  `;
}

function renderSpread() {
  const [lead, second, ...rest] = data.articles;
  spread.innerHTML = `
    <article class="page page-left">
      <header class="page-header">
        <span>${escapeHtml(data.masthead)}</span>
        <button type="button" data-action="close">Свернуть</button>
      </header>
      ${renderArticle(lead, true)}
      ${second ? renderArticle(second) : ''}
    </article>
    <div class="fold" aria-hidden="true"></div>
    <article class="page page-right">
      <header class="page-header">
        <span>${escapeHtml(displayDate())}</span>
        <span>${escapeHtml(data.issue)}</span>
      </header>
      ${rest.map(article => renderArticle(article)).join('')}
      ${renderSources()}
    </article>
  `;
}

function render() {
  renderCover();
  renderSpread();
  toggleViewButton.disabled = false;
  editSourcesButton.disabled = false;
  setView(newspaper.dataset.view || 'cover');
}

function setView(view) {
  newspaper.dataset.view = view;
  const isCover = view === 'cover';
  toggleViewButton.textContent = isCover ? 'Развернуть газету' : 'Свернуть газету';
  hint.textContent = isCover
    ? 'Первая страница. Нажмите «Развернуть газету», чтобы открыть разворот.'
    : 'Разворот газеты. Нажмите «Свернуть газету», чтобы вернуться к шапке.';
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await desk.requestFullscreen();
    }
  } catch {
    hint.textContent = 'Полноэкранный режим недоступен в этом браузере.';
  }
}

function renderSourceFields() {
  sourcesFields.innerHTML = data.articles.map(article => `
    <fieldset class="source-field">
      <legend>${escapeHtml(article.title)}</legend>
      <label>
        Название
        <input data-id="${escapeHtml(article.id)}" data-field="name" value="${escapeHtml(article.source.name)}">
      </label>
      <label>
        Ссылка
        <input type="url" data-id="${escapeHtml(article.id)}" data-field="url" value="${escapeHtml(article.source.url)}">
      </label>
    </fieldset>
  `).join('');
}

newspaper.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'open') {
    setView('spread');
  }
  if (action === 'close') {
    setView('cover');
  }
});

toggleViewButton.addEventListener('click', () => {
  setView(newspaper.dataset.view === 'cover' ? 'spread' : 'cover');
});

fullscreenButton.addEventListener('click', toggleFullscreen);

document.addEventListener('fullscreenchange', () => {
  fullscreenButton.textContent = document.fullscreenElement ? 'Выйти из полноэкранного режима' : 'На весь экран';
});

editSourcesButton.addEventListener('click', () => {
  renderSourceFields();
  sourcesDialog.showModal();
});

cancelSourcesButton.addEventListener('click', () => sourcesDialog.close());

sourcesForm.addEventListener('submit', event => {
  event.preventDefault();
  const overrides = {};
  sourcesFields.querySelectorAll('input[data-id]').forEach(input => {
    const id = input.dataset.id;
    overrides[id] ||= {};
    overrides[id][input.dataset.field] = input.value.trim();
  });
  sourceOverrides = overrides;
  saveOverrides();
  data = applyOverrides();
  render();
  sourcesDialog.close();
});

resetSourcesButton.addEventListener('click', () => {
  sourceOverrides = {};
  try {
    localStorage.removeItem(storageKey);
  } catch {
    return;
  }
  data = copyData(originalData);
  render();
  renderSourceFields();
});

async function init() {
  try {
    const response = await fetch('news.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    originalData = await response.json();
    data = applyOverrides();
    render();
  } catch {
    cover.innerHTML = '<p class="loading">Не удалось загрузить news.json. Запустите локальный сервер из папки newspaper.</p>';
    hint.textContent = 'Проверьте путь к news.json и перезагрузите страницу.';
  }
}

init();
