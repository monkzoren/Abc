// The page for parents: a simple gate (an addition question) and the statistics.

import { lang, t } from '../i18n.js';
import { summary, resetProgress, exportData } from '../progress.js';
import { hasVoice } from '../audio.js';
import { html, letterSvg, icon } from './shared.js';

const GAME_IDS = ['balloons', 'first', 'trace', 'draw', 'spell'];

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)} %`);

function fmtTime(seconds) {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} ${t('stats.minutes')}`;
  return `${Math.floor(m / 60)} t ${m % 60} ${t('stats.minutes')}`;
}

/** Ask an addition question that small children cannot answer yet. */
function gate(root, onPass) {
  const a = 6 + Math.floor(Math.random() * 7);
  const b = 7 + Math.floor(Math.random() * 6);
  const el = html(`<div class="screen parents-gate">
    <a class="round-btn" href="#home" aria-label="${t('back')}">${icon('home')}</a>
    <form class="gate-card">
      <div class="gate-icon">${icon('lock')}</div>
      <h1>${t('gate.title')}</h1>
      <label>${t('gate.question')(a, b)}<input inputmode="numeric" pattern="[0-9]*" autocomplete="off" required></label>
      <button class="pill">${t('gate.ok')}</button>
      <p class="gate-msg" aria-live="polite"></p>
    </form></div>`);
  const form = el.querySelector('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (Number(form.querySelector('input').value) === a + b) {
      el.remove();
      onPass();
    } else {
      form.querySelector('.gate-msg').textContent = t('gate.wrong');
      form.querySelector('input').value = '';
    }
  });
  root.appendChild(el);
  setTimeout(() => form.querySelector('input').focus(), 50);
}

function statsPage(root) {
  const L = lang();
  const s = summary(L.code, L.alphabet);
  const maxMin = Math.max(1, ...s.last7.map((d) => d.minutes));
  const dayName = (d) => d.toLocaleDateString(L.code === 'no' ? 'nb' : L.code, { weekday: 'short' });
  const el = html(`<div class="screen parents">
    <header class="game-bar">
      <a class="round-btn" href="#home" aria-label="${t('back')}">${icon('home')}</a>
      <h1>${t('stats.title')} · ${L.name}</h1><span></span>
    </header>
    <main class="stats">
      ${hasVoice() ? '' : `<p class="notice">${t('noVoice')}</p>`}
      ${s.attempts === 0 ? `<p class="notice">${t('stats.noData')}</p>` : ''}
      <section class="tiles">
        <div class="stat"><b>${fmtTime(s.totalSeconds)}</b><span>${t('stats.playTime')}</span></div>
        <div class="stat"><b>${s.sessions}</b><span>${t('stats.sessions')}</span></div>
        <div class="stat"><b>${s.daysActive}</b><span>${t('stats.daysActive')}</span></div>
        <div class="stat"><b>${pct(s.accuracy)}</b><span>${t('stats.accuracy')}</span></div>
        <div class="stat"><b>${s.mastered} / ${L.alphabet.length}</b><span>${t('stats.mastered')}</span></div>
      </section>

      <section>
        <h2>${t('stats.last7')}</h2>
        <div class="bars" role="table">
          ${s.last7.map((d) => `<div class="bar-col" role="row" title="${d.day}: ${d.minutes} ${t('stats.minutes')}">
            <span class="bar-val" role="cell">${d.minutes || ''}</span>
            <span class="bar" style="height:${(d.minutes / maxMin) * 100}%"></span>
            <span class="bar-day" role="cell">${dayName(d.date)}</span></div>`).join('')}
        </div>
      </section>

      <section>
        <h2>${t('stats.lettersHeading')}</h2>
        <p class="help">${t('stats.lettersHelp')}</p>
        <div class="stat-letters">
          ${s.letters.map((l) => `<div class="stat-letter stars-${l.stars}" title="${l.letter}: ${l.correct}/${l.attempts}">
            ${letterSvg(l.letter, { width: 14 })}
            <span class="card-stars">${'★'.repeat(l.stars)}<span class="off">${'★'.repeat(3 - l.stars)}</span></span>
            <small>${l.attempts ? pct(l.accuracy) : '–'}</small></div>`).join('')}
        </div>
      </section>

      <div class="two-col">
        <section>
          <h2>${t('stats.trouble')}</h2>
          ${s.trouble.length ? `<ul class="plain">${s.trouble.map((l) => `<li><b>${l.letter}</b> ${pct(l.accuracy)} <small>(${l.attempts} ${t('stats.attempts')})</small></li>`).join('')}</ul>` : '<p class="help">–</p>'}
        </section>
        <section>
          <h2>${t('stats.confusions')}</h2>
          ${s.confusions.length ? `<ul class="plain">${s.confusions.map((c) => `<li><b>${c.target}</b> ↔ <b>${c.chosen}</b> <small>(${c.n}×)</small></li>`).join('')}</ul>` : '<p class="help">–</p>'}
        </section>
      </div>

      <section>
        <h2>${t('stats.gamesHeading')}</h2>
        <table class="game-table">
          ${GAME_IDS.map((id) => {
            const g = s.games[id] || { a: 0, c: 0 };
            return `<tr><th>${t('games.' + id)}</th><td>${g.a} ${t('stats.attempts')}</td><td>${g.c} ${t('stats.correct')}</td><td>${pct(g.a ? g.c / g.a : null)}</td></tr>`;
          }).join('')}
        </table>
      </section>

      <section class="actions">
        <button class="pill export">${t('stats.export')}</button>
        <button class="pill danger reset">${t('stats.reset')}</button>
      </section>
    </main></div>`);

  // Copy the data to the clipboard. Some hosts block file downloads, but copy works on all hosts.
  const exportBtn = el.querySelector('.export');
  exportBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportData());
      exportBtn.textContent = t('stats.copied');
    } catch {
      exportBtn.textContent = t('stats.copyFailed');
    }
  });
  // Ask again on the button itself (the first tap), because some hosts block confirm().
  const resetBtn = el.querySelector('.reset');
  let armed = false;
  resetBtn.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      resetBtn.textContent = t('stats.resetConfirm');
      setTimeout(() => { armed = false; resetBtn.textContent = t('stats.reset'); }, 5000);
      return;
    }
    resetProgress(L.code);
    el.remove();
    statsPage(root);
  });
  root.appendChild(el);
}

export default function start(root) {
  gate(root, () => statsPage(root));
  return () => {};
}
