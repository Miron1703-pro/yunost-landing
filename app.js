const chart = document.querySelector('#chart');
const detail = document.querySelector('#year-detail');
const yearIssues = document.querySelector('#year-issues');
const maximum = Math.max(...chronology.map(entry => entry.poems));

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function publicationTitle(work) {
  const title = '«' + work.title + '»';
  return /^\d/.test(work.page) ? title + ', с. ' + work.page : title;
}

function showIssues(year) {
  const groups = issuePublications[year].map(issue => {
    const panel = document.createElement('details');
    panel.append(element('summary', 'Что ещё печатали в № ' + issue.issue + '?'));
    if (issue.works.length) {
      const works = document.createElement('ul');
      works.className = 'issue-works';
      for (const work of issue.works) {
        works.append(element('li', publicationTitle(work) + ' · ' + work.author));
      }
      panel.append(element('p', 'Другие названия из корпуса'), works);
    }
    panel.append(element('p', 'Авторы по оглавлению · ' + issue.authors.join(', '), 'issue-authors'));
    return panel;
  });
  yearIssues.replaceChildren(...groups);
}

function showYear(entry) {
  for (const button of chart.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.year) === entry.year));
  }
  const heading = document.createElement('div');
  heading.append(
    element('p', 'Темы выбранных текстов', 'year-key'),
    element('h3', entry.theme),
    element('span', 'Стихотворений за год — ' + entry.poems, 'year-count')
  );
  const works = document.createElement('ul');
  for (const work of entry.works) {
    const item = element('li', '«' + work.title + '»');
    item.append(element('small', work.author + ' · № ' + work.issue + ', с. ' + work.page));
    works.append(item);
  }
  detail.replaceChildren(element('strong', entry.year), heading, works);
  showIssues(entry.year);
}

for (const entry of chronology) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'year-button';
  button.dataset.year = entry.year;
  button.setAttribute('aria-label', entry.year + ' год. Стихотворений — ' + entry.poems);
  button.setAttribute('aria-controls', 'year-detail');
  const bed = element('span', '', 'bar-bed');
  const bar = element('span', '', 'bar');
  bar.style.setProperty('--height', (entry.poems / maximum * 100) + '%');
  bed.append(bar);
  button.append(bed, element('span', entry.year));
  button.addEventListener('click', () => showYear(entry));
  chart.append(button);
}
showYear(chronology[0]);

const scanDialog = document.querySelector('.scan-dialog');
const enlargedScan = scanDialog.querySelector('img');
const scanCaption = scanDialog.querySelector('figcaption');

for (const link of document.querySelectorAll('.scan-link')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !scanDialog.showModal) return;

    event.preventDefault();
    enlargedScan.src = link.href;
    enlargedScan.alt = link.querySelector('img').alt;
    scanCaption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    scanDialog.showModal();
  });
}
