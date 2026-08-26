/**
 * nav.js — Shared sidebar + hamburger navigation
 *
 * Include this script in <head> on every page. It will:
 *  - Skip all nav injection when the page is loaded inside an iframe
 *    (e.g. the calendar's iframe modal), so those views stay clean.
 *  - Otherwise inject the sidebar (desktop) and hamburger drawer (mobile)
 *    by wrapping the existing <body> children in the app-layout structure.
 */
(function () {
  'use strict';

  // ── Daily Run task sync ──────────────────────────────────────────────────
  // Runs on every page (even inside iframes) so the "Run today" task in the
  // Journal's daily task list (Morning Planning → Daily Todos) stays in sync
  // regardless of which page the user visits first.
  function syncDailyRunTask() {
    try {
      if (localStorage.getItem('daily5k_mode') !== 'on') return;
      function p2(n) { return n < 10 ? '0' + n : '' + n; }
      var d = new Date();
      var today = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());

      var ranToday = false;
      try {
        var acts = JSON.parse(localStorage.getItem('activity_tracker_v1') || '[]');
        ranToday = acts.some(function (a) { return a && a.type === 'run' && a.date === today; });
      } catch (e) {}

      var entries = {};
      try { entries = JSON.parse(localStorage.getItem('journal_entries') || '{}'); } catch (e) {}
      if (!entries[today]) entries[today] = {};
      if (!entries[today].morning) entries[today].morning = { focus: '', goalConnections: [], todos: [] };
      var todos = entries[today].morning.todos || [];

      var idx = todos.findIndex(function (t) { return t && t.dailyRun; });
      if (idx === -1) {
        todos.unshift({ id: 'daily5k_' + today, text: 'Run today', done: ranToday, dailyRun: true });
      } else if (ranToday && !todos[idx].done) {
        todos[idx].done = true;
      }
      entries[today].morning.todos = todos;
      localStorage.setItem('journal_entries', JSON.stringify(entries));
    } catch (e) {}
  }
  syncDailyRunTask();
  window.syncDailyRunTask = syncDailyRunTask;

  // ── Skip when running inside an iframe ──────────────────────────────────
  if (window.self !== window.top) return;

  // Capture script base path now, while currentScript is still available
  var NAV_BASE = (document.currentScript ? document.currentScript.src : '').replace(/\/[^\/]*$/, '/');

  // ── Inject Google Font ──────────────────────────────────────────────────
  var preconnect1 = document.createElement('link');
  preconnect1.rel = 'preconnect';
  preconnect1.href = 'https://fonts.googleapis.com';
  document.head.insertBefore(preconnect1, document.head.firstChild);
  var preconnect2 = document.createElement('link');
  preconnect2.rel = 'preconnect';
  preconnect2.href = 'https://fonts.gstatic.com';
  preconnect2.crossOrigin = '';
  document.head.insertBefore(preconnect2, document.head.firstChild);
  var fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,400&family=DM+Serif+Text:ital@0;1&display=swap';
  document.head.insertBefore(fontLink, document.head.firstChild);

  // ── Inject CSS ──────────────────────────────────────────────────────────
  var style = document.createElement('style');
  style.textContent =
    /* variables */
    ':root{--nav-accent:#c4864a;--nav-bg:#1c1814;--nav-surface:#252018;--nav-border:#3a3025}' +

    /* app layout */
    '.app-layout{display:flex;min-height:100vh}' +
    '.page-content{flex:1;display:flex;flex-direction:column;min-width:0}' +

    /* sidebar */
    '.sidebar{width:220px;flex-shrink:0;' +
      'background:linear-gradient(175deg,#252018 0%,var(--nav-bg) 55%);' +
      'border-right:1px solid var(--nav-border);' +
      'display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow-y:auto}' +
    '.sidebar-header{padding:0 1.25rem;height:60px;display:flex;align-items:center;gap:0.6rem;' +
      'border-bottom:1px solid var(--nav-border);flex-shrink:0}' +
    '.sidebar-logo{width:30px;height:30px;object-fit:contain;flex-shrink:0}' +
    '.sidebar-brand{font-family:"Playfair Display",Georgia,serif;font-size:0.78rem;font-weight:700;font-style:italic;' +
      'color:#e8dfd0;letter-spacing:0.04em}' +
    '.sidebar-nav{padding:1rem 0.5rem;overflow-y:auto;flex:1}' +
    '.sidebar-section{font-family:"DM Serif Text",Georgia,serif;font-size:0.57rem;font-weight:400;font-style:italic;' +
      'letter-spacing:0.16em;text-transform:uppercase;color:#5a4e40;padding:0.75rem 0.75rem 0.3rem}' +
    '.sidebar-link{display:flex;align-items:center;gap:0.6rem;padding:0.55rem 0.75rem;' +
      'border-radius:2px;text-decoration:none;color:#9a8a76;' +
      'font-family:"DM Serif Text",Georgia,serif;font-size:0.82rem;font-weight:400;' +
      'transition:color 0.18s,background 0.18s,border-color 0.18s;' +
      'border-left:2px solid transparent}' +
    '.sidebar-link:hover{color:#e8dfd0;background:rgba(232,223,208,0.05);border-left-color:rgba(196,134,74,0.35)}' +
    '.sidebar-link.active{color:var(--nav-accent);background:rgba(196,134,74,0.08);border-left-color:var(--nav-accent)}' +
    '.sidebar-link svg{flex-shrink:0;opacity:0.45;transition:opacity 0.18s}' +
    '.sidebar-link:hover svg,.sidebar-link.active svg{opacity:1}' +
    '.sidebar-link.external::after{content:"↗";font-size:0.6rem;margin-left:auto;opacity:0.4;flex-shrink:0;transition:opacity 0.18s}' +
    '.sidebar-link.external:hover::after{opacity:0.8}' +
    '@media(max-width:1024px){.sidebar{display:none}}' +

    /* mobile header */
    '.mobile-header{display:none;align-items:center;gap:0.75rem;padding:0 1rem;height:52px;' +
      'background:var(--nav-bg);border-bottom:1px solid var(--nav-border);flex-shrink:0;' +
      'position:sticky;top:0;z-index:50}' +
    '@media(max-width:1024px){.mobile-header{display:flex}}' +
    '.hamburger-btn{display:flex;flex-direction:column;justify-content:center;gap:5px;' +
      'width:36px;height:36px;border:none;background:none;cursor:pointer;padding:6px;' +
      'border-radius:3px;transition:background 0.15s;flex-shrink:0}' +
    '.hamburger-btn:hover{background:rgba(255,255,252,0.06)}' +
    '.hamburger-btn .hb-bar{display:block;width:18px;height:1.5px;background:#58584e;' +
      'border-radius:1px;transition:background 0.15s}' +
    '.hamburger-btn:hover .hb-bar{background:#b5a48e}' +
    '.mobile-brand{font-family:"Playfair Display",Georgia,serif;font-size:0.82rem;font-weight:700;font-style:italic;' +
      'color:#e8dfd0;letter-spacing:0.02em}' +
    '.mobile-logo{width:26px;height:26px;object-fit:contain;flex-shrink:0}' +

    /* mobile nav overlay */
    '.mobile-nav-overlay{position:fixed;inset:0;z-index:800;background:rgba(0,0,0,0.72);' +
      'opacity:0;visibility:hidden;transition:opacity 0.25s ease,visibility 0s linear 0.25s}' +
    '.mobile-nav-overlay.open{opacity:1;visibility:visible;' +
      'transition:opacity 0.25s ease,visibility 0s linear 0s}' +

    /* mobile nav drawer */
    '.mobile-nav-drawer{position:fixed;top:0;left:0;bottom:0;width:260px;max-width:85vw;' +
      'z-index:900;background:var(--nav-bg);border-right:1px solid var(--nav-border);' +
      'display:flex;flex-direction:column;' +
      'transform:translateX(-100%);transition:transform 0.28s cubic-bezier(0.32,0.72,0,1);' +
      'overflow-y:auto}' +
    '.mobile-nav-drawer.open{transform:translateX(0)}' +
    '.mobile-nav-drawer-header{padding:0 1rem;height:52px;display:flex;align-items:center;' +
      'justify-content:space-between;border-bottom:1px solid var(--nav-border);flex-shrink:0}' +
    '.mobile-nav-close{display:flex;align-items:center;justify-content:center;' +
      'width:32px;height:32px;border:none;background:none;cursor:pointer;' +
      'border-radius:3px;color:#58584e;transition:background 0.15s,color 0.15s}' +
    '.mobile-nav-close:hover{background:rgba(255,255,252,0.06);color:#c8c4b4}' +

    /* sidebar stats footer */
    '.sidebar-stats-footer{padding:0.5rem 0.5rem 0.75rem;border-top:1px solid var(--nav-border);flex-shrink:0}' +

    /* legal disclaimer strip */
    '.nav-disclaimer{padding:0.85rem 1.5rem;font-size:0.67rem;font-style:italic;' +
      'color:#4a4035;border-top:1px solid #2a2318;text-align:center;' +
      'line-height:1.65;flex-shrink:0}' +
    '.nav-disclaimer a{color:#6a5e50;text-decoration:none;border-bottom:1px solid #3a3025}' +
    '.nav-disclaimer a:hover{color:#9a8a76}' +

    /* storage notice banner */
    '.nav-storage-notice{position:fixed;bottom:0;left:0;right:0;z-index:9000;' +
      'background:#181410;border-top:1px solid #2e2820;' +
      'padding:0.85rem 1.25rem;display:flex;align-items:center;gap:1rem;flex-wrap:wrap;' +
      'font-size:0.72rem;color:#7a6e60;font-family:"DM Serif Text",Georgia,serif;' +
      'box-shadow:0 -4px 24px rgba(0,0,0,0.45)}' +
    '.nav-storage-notice p{margin:0;flex:1;min-width:180px;line-height:1.55}' +
    '.nav-storage-notice a{color:#8a7e6e;border-bottom:1px solid #3a3025;text-decoration:none}' +
    '.nav-storage-notice a:hover{color:#b5a48e}' +
    '.nav-storage-notice-btn{flex-shrink:0;padding:0.4rem 1rem;' +
      'background:rgba(196,134,74,0.12);border:1px solid rgba(196,134,74,0.3);' +
      'color:#c4864a;border-radius:2px;cursor:pointer;font-size:0.7rem;' +
      'font-family:"DM Serif Text",Georgia,serif;letter-spacing:0.04em;' +
      'transition:background 0.15s,border-color 0.15s}' +
    '.nav-storage-notice-btn:hover{background:rgba(196,134,74,0.22);border-color:rgba(196,134,74,0.5)}' +

    /* morning routine reminder */
    '.nav-morning-reminder{background:#1c1814;border-bottom:1px solid rgba(196,134,74,0.28);' +
      'padding:0.55rem 1.25rem;display:flex;align-items:center;gap:1rem;' +
      'font-size:0.72rem;color:#9a8a76;font-family:"DM Serif Text",Georgia,serif;line-height:1.4}' +
    '.nav-morning-reminder p{margin:0;flex:1;min-width:0}' +
    '.nav-morning-reminder-link{color:#c4864a;text-decoration:none;' +
      'border-bottom:1px solid rgba(196,134,74,0.4);transition:color 0.15s,border-color 0.15s;white-space:nowrap}' +
    '.nav-morning-reminder-link:hover{color:#d4a47a;border-bottom-color:rgba(196,134,74,0.7)}' +
    '.nav-morning-reminder-dismiss{flex-shrink:0;background:none;border:1px solid #3a3025;' +
      'color:#5a5040;cursor:pointer;padding:0.2rem 0.55rem;border-radius:2px;' +
      'font-family:"DM Serif Text",Georgia,serif;font-size:0.75rem;' +
      'transition:border-color 0.15s,color 0.15s;line-height:1}' +
    '.nav-morning-reminder-dismiss:hover{border-color:#5a5040;color:#9a8a76}' +

    /* weekly backup reminder */
    '.nav-backup-reminder{background:#1a1c18;border-bottom:1px solid rgba(134,174,100,0.25);' +
      'padding:0.55rem 1.25rem;display:flex;align-items:center;gap:1rem;' +
      'font-size:0.72rem;color:#9a8a76;font-family:"DM Serif Text",Georgia,serif;line-height:1.4}' +
    '.nav-backup-reminder p{margin:0;flex:1;min-width:0}' +
    '.nav-backup-reminder-btn{background:none;border:none;padding:0;cursor:pointer;' +
      'color:#86ae64;font-family:"DM Serif Text",Georgia,serif;font-size:0.72rem;' +
      'border-bottom:1px solid rgba(134,174,100,0.4);transition:color 0.15s,border-color 0.15s}' +
    '.nav-backup-reminder-btn:hover{color:#a0c87e;border-bottom-color:rgba(134,174,100,0.7)}' +

    /* event reminder popup */
    '.nav-event-reminder-overlay{position:fixed;inset:0;z-index:9100;background:rgba(0,0,0,0.75);' +
      'display:flex;align-items:center;justify-content:center;' +
      'opacity:0;visibility:hidden;transition:opacity 0.2s ease,visibility 0s linear 0.2s}' +
    '.nav-event-reminder-overlay.open{opacity:1;visibility:visible;' +
      'transition:opacity 0.2s ease,visibility 0s linear 0s}' +
    '.nav-er-modal{background:#252018;border:1px solid #4a3e2e;border-radius:3px;' +
      'padding:1.3rem 1.45rem 1.1rem;width:min(340px,calc(100vw - 2rem));' +
      'box-shadow:0 16px 48px rgba(0,0,0,0.6);' +
      'transform:scale(0.9) translateY(-10px);' +
      'transition:transform 0.25s cubic-bezier(0.34,1.56,0.64,1)}' +
    '.nav-event-reminder-overlay.open .nav-er-modal{transform:scale(1) translateY(0)}' +
    '.nav-er-header{display:flex;align-items:center;gap:0.5rem;' +
      'font-family:"Playfair Display",Georgia,serif;font-size:0.9rem;font-weight:700;font-style:italic;' +
      'color:#c4864a;margin-bottom:0.85rem;padding-bottom:0.6rem;border-bottom:1px solid #3a3025}' +
    '.nav-er-event{padding:0.55rem 0;border-bottom:1px solid #2e271d}' +
    '.nav-er-event:last-of-type{border-bottom:none}' +
    '.nav-er-event-name{font-family:"DM Serif Text",Georgia,serif;font-size:0.9rem;color:#e8dfd0;margin-bottom:0.15rem}' +
    '.nav-er-event-date{font-family:"DM Serif Text",Georgia,serif;font-size:0.7rem;font-style:italic;color:#9a8a76}' +
    '.nav-er-actions{display:flex;gap:0.5rem;justify-content:flex-end;margin-top:0.85rem;' +
      'padding-top:0.6rem;border-top:1px solid #3a3025}' +
    '.nav-er-btn-calendar{display:inline-flex;align-items:center;padding:0.38rem 0.8rem;' +
      'background:rgba(196,134,74,0.1);border:1px solid rgba(196,134,74,0.4);' +
      'color:#c4864a;border-radius:2px;text-decoration:none;' +
      'font-family:"DM Serif Text",Georgia,serif;font-size:0.77rem;' +
      'transition:background 0.15s,border-color 0.15s}' +
    '.nav-er-btn-calendar:hover{background:rgba(196,134,74,0.2);border-color:#c4864a}' +
    '.nav-er-btn-dismiss{background:transparent;border:1px solid #3a3025;color:#9a8a76;' +
      'border-radius:2px;padding:0.38rem 0.75rem;' +
      'font-family:"DM Serif Text",Georgia,serif;font-size:0.77rem;cursor:pointer;' +
      'transition:border-color 0.15s,color 0.15s}' +
    '.nav-er-btn-dismiss:hover{border-color:#5a5040;color:#e8dfd0}';
  document.head.appendChild(style);

  // ── Inject favicon ───────────────────────────────────────────────────────
  var faviconIco = document.createElement('link');
  faviconIco.rel = 'icon';
  faviconIco.href = NAV_BASE + 'assets/favicon.ico';
  document.head.appendChild(faviconIco);
  var favicon32 = document.createElement('link');
  favicon32.rel = 'icon';
  favicon32.type = 'image/png';
  favicon32.sizes = '32x32';
  favicon32.href = NAV_BASE + 'assets/favicon-32.png';
  document.head.appendChild(favicon32);
  var favicon16 = document.createElement('link');
  favicon16.rel = 'icon';
  favicon16.type = 'image/png';
  favicon16.sizes = '16x16';
  favicon16.href = NAV_BASE + 'assets/favicon-16.png';
  document.head.appendChild(favicon16);

  // ── Nav structure ────────────────────────────────────────────────────────
  var SECTIONS = [
    {
      label: 'Planning',
      links: [
        { key: 'calendar',  href: '../calendar/',               text: 'Calendar',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="10" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M1.5 5.5h11M4.5 1v3M9.5 1v3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
        { key: 'todos',     href: '../todos/',                  text: 'To-Do List',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="1.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M4 7l2 2 4-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        { key: 'activities', href: '../activities/',               text: 'Activities',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/><rect x="7.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/><rect x="1.5" y="7.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/><rect x="7.5" y="7.5" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/></svg>' },
        { key: 'trips',     href: '../trips/',                  text: 'Trips',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.5C4.515 1.5 2.5 3.515 2.5 6c0 3.5 4.5 6.5 4.5 6.5s4.5-3 4.5-6.5c0-2.485-2.015-4.5-4.5-4.5z" stroke="currentColor" stroke-width="1.4"/><circle cx="7" cy="6" r="1.5" stroke="currentColor" stroke-width="1.4"/></svg>' },
      ]
    },
    {
      label: 'Self Improvement',
      links: [
        { key: 'daily5k',    href: '../daily-5k-tracker/',   text: 'Daily Run',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="3" r="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M4 12.5l1.5-4 1.5 2 1.5-2 1.5 4M7 5.5v2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        { key: 'bouldering', href: '../bouldering-tracker/', text: 'Bouldering',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 11.5c0 0 1.5-3 3-4s2-3 2-3 1 2 2 3 3 4 3 4H2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="5.5" cy="7" r="0.8" fill="currentColor"/><circle cx="8" cy="8.5" r="0.8" fill="currentColor"/></svg>' },
        { key: 'journal',    href: '../journal/',            text: 'Journal',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2.5" y="1.5" width="9" height="11" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M5 4.5h4M5 7h4M5 9.5h2.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M2.5 3.5h-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
        { key: 'calorie-tracker', href: '../calorie-tracker/', text: 'Calorie Tracker',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="currentColor" stroke-width="1.4"/><path d="M7 4v3l2 1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        { key: 'workout', href: '../workout/', text: 'Workout',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 7h1.5M11 7h1.5M3 7h8M3 5v4M11 5v4M5 3.5V5M5 9v1.5M9 3.5V5M9 9v1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
        { key: 'stretching', href: '../stretching/', text: 'Stretching',
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.5c0 3-4.5 4.5-4.5 8a4.5 4.5 0 0 0 9 0c0-3.5-4.5-5-4.5-8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>' },
      ]
    },
    {
      label: 'Other Sites',
      links: [
        { key: 'easy-time-tracker-ext', href: 'https://xssxghjk.github.io/Easy-Time-Tracker/', text: 'Easy Time Tracker', external: true,
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7.5" r="5.5" stroke="currentColor" stroke-width="1.4"/><path d="M7 4.5v3l1.75 1.75" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        { key: 'my-fab-journey-ext', href: 'https://xssxghjk.github.io/My-FaB-Journey/', text: 'My FaB Journey', external: true,
          icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="2.5" y="1.5" width="9" height="11" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M5 4.5h4M5 7h3.5M5 9.5h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="10" cy="10" r="2.5" fill="var(--nav-bg)" stroke="currentColor" stroke-width="1.2"/><path d="M10 8.8v1.2l.8.8" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
      ]
    }
  ];

  var STATS_LINK = { key: 'project-stats', href: '../project-stats/', text: 'Site Stats',
    icon: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="7.5" width="3" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/><rect x="5.5" y="4.5" width="3" height="8" rx="1" stroke="currentColor" stroke-width="1.4"/><rect x="10" y="1.5" width="3" height="11" rx="1" stroke="currentColor" stroke-width="1.4"/></svg>' };

  function getActivePage() {
    var p = window.location.pathname;
    if (/\/calendar(\/|$)/.test(p))               return 'calendar';
    if (/\/todos(\/|$)/.test(p))                  return 'todos';
    if (/\/activities(\/|$)/.test(p))              return 'activities';
    if (/\/trips(\/|$)/.test(p))                  return 'trips';
    if (/\/trip(\/|$)/.test(p))                   return 'trips';  // trip detail
    if (/\/daily-5k-tracker(\/|$)/.test(p))       return 'daily5k';
    if (/\/bouldering-tracker(\/|$)/.test(p))    return 'bouldering';
    if (/\/journal(\/|$)/.test(p))                return 'journal';
    if (/\/calorie-tracker(\/|$)/.test(p))        return 'calorie-tracker';
    if (/\/workout(\/|$)/.test(p))                return 'workout';
    if (/\/stretching(\/|$)/.test(p))             return 'stretching';
    if (/\/project-stats(\/|$)/.test(p))          return 'project-stats';
    if (/\/profile(\/|$)/.test(p))               return 'profile';
    return null;
  }

  function buildLinks(activePage) {
    var html = '';
    SECTIONS.forEach(function (section, i) {
      html += '<div class="sidebar-section"' +
        (i > 0 ? ' style="margin-top:0.25rem"' : '') + '>' +
        section.label + '</div>';
      section.links.forEach(function (link) {
        var cls = 'sidebar-link' + (link.key === activePage ? ' active' : '') + (link.external ? ' external' : '');
        var attrs = link.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        html += '<a class="' + cls + '" href="' + link.href + '"' + attrs + '>' +
          link.icon + link.text + '</a>';
      });
    });
    return html;
  }

  function buildStatsFooter(activePage) {
    var cls = 'sidebar-link' + (STATS_LINK.key === activePage ? ' active' : '');
    return '<div class="sidebar-stats-footer">' +
      '<a class="' + cls + '" href="' + STATS_LINK.href + '">' +
      STATS_LINK.icon + STATS_LINK.text + '</a>' +
      '</div>';
  }

  // ── DOM injection (runs after the page has parsed) ───────────────────────
  function init() {
    var activePage   = getActivePage();
    var linksHtml    = buildLinks(activePage);
    var statsFooter  = buildStatsFooter(activePage);

    // Sidebar (desktop)
    var sidebar = document.createElement('aside');
    sidebar.className = 'sidebar';
    sidebar.innerHTML =
      '<div class="sidebar-header">' +
        '<a href="' + NAV_BASE + 'profile/" class="sidebar-header-link" style="display:flex;align-items:center;gap:0.6rem;text-decoration:none;min-width:0">' +
          '<img src="' + NAV_BASE + 'assets/logo-64.png" class="sidebar-logo" alt="">' +
          '<span class="sidebar-brand">xssxghjk</span>' +
        '</a>' +
      '</div>' +
      '<nav class="sidebar-nav">' + linksHtml + '</nav>' +
      statsFooter;

    // Mobile header strip
    var mobileHeader = document.createElement('div');
    mobileHeader.className = 'mobile-header';
    mobileHeader.innerHTML =
      '<button class="hamburger-btn" id="hamburger-btn"' +
        ' aria-label="Open navigation" aria-expanded="false"' +
        ' aria-controls="mobile-nav-drawer">' +
        '<span class="hb-bar"></span>' +
        '<span class="hb-bar"></span>' +
        '<span class="hb-bar"></span>' +
      '</button>' +
      '<a href="' + NAV_BASE + 'profile/" style="display:flex;align-items:center;gap:0.5rem;text-decoration:none;min-width:0">' +
        '<img src="' + NAV_BASE + 'assets/logo-64.png" class="mobile-logo" alt="">' +
        '<span class="mobile-brand">xssxghjk</span>' +
      '</a>';

    // Wrap all current body children in .app-layout > .page-content
    var appLayout   = document.createElement('div');
    appLayout.className = 'app-layout';
    var pageContent = document.createElement('div');
    pageContent.className = 'page-content';
    while (document.body.firstChild) {
      pageContent.appendChild(document.body.firstChild);
    }
    pageContent.insertBefore(mobileHeader, pageContent.firstChild);
    var disclaimer = document.createElement('div');
    disclaimer.className = 'nav-disclaimer';
    disclaimer.innerHTML = '<a href="' + NAV_BASE + 'privacy/">Privacy Policy</a>';
    pageContent.appendChild(disclaimer);

    // Storage notice banner (dismissed state persisted in localStorage)
    if (!localStorage.getItem('nav_notice_v1')) {
      var notice = document.createElement('div');
      notice.className = 'nav-storage-notice';
      notice.innerHTML =
        '<p>This site stores data <strong style="color:#9a8a76;font-weight:normal">locally in your browser</strong> ' +
        '(localStorage) to save things like decks, training logs, and UI preferences. ' +
        'No cookies, no analytics, no data is ever sent to a server. ' +
        '<a href="' + NAV_BASE + 'privacy/">Learn more</a></p>' +
        '<button class="nav-storage-notice-btn" id="nav-notice-dismiss">Got it</button>';
      document.body.appendChild(notice);
      document.getElementById('nav-notice-dismiss').addEventListener('click', function () {
        localStorage.setItem('nav_notice_v1', '1');
        notice.remove();
      });
    }

    appLayout.appendChild(sidebar);
    appLayout.appendChild(pageContent);
    document.body.appendChild(appLayout);

    // Storage percentage display — shown in every page footer
    (function () {
      var u = 0;
      try {
        for (var k in localStorage) {
          if (Object.prototype.hasOwnProperty.call(localStorage, k))
            u += (k.length + localStorage[k].length) * 2;
        }
      } catch (e) {}
      var pct = +(u / (5 * 1024 * 1024) * 100).toFixed(1);
      var el = document.getElementById('storage-size');
      if (!el) {
        var footerEl = document.querySelector('footer');
        if (footerEl) {
          el = document.createElement('span');
          el.id = 'storage-size';
          el.style.marginLeft = '0.5rem';
          footerEl.appendChild(el);
        }
      }
      if (el) {
        el.textContent = 'Storage: ' + pct + '%';
        el.style.opacity = '0.65';
        if (pct > 90) el.style.color = '#f87171';
        else if (pct > 70) el.style.color = '#fbbf24';
      }
    })();

    // Morning routine reminder
    checkMorningReminder(pageContent);

    // Weekly backup reminder
    checkBackupReminder(pageContent);

    // Calendar event reminders
    checkEventReminders();

    // Mobile nav overlay (backdrop)
    var overlay = document.createElement('div');
    overlay.className = 'mobile-nav-overlay';
    overlay.id = 'mobile-nav-overlay';
    document.body.appendChild(overlay);

    // Mobile nav drawer
    var drawer = document.createElement('nav');
    drawer.className = 'mobile-nav-drawer';
    drawer.id = 'mobile-nav-drawer';
    drawer.setAttribute('aria-label', 'Navigation menu');
    drawer.innerHTML =
      '<div class="mobile-nav-drawer-header">' +
        '<a href="' + NAV_BASE + 'profile/" style="display:flex;align-items:center;gap:0.5rem;text-decoration:none;min-width:0">' +
          '<img src="' + NAV_BASE + 'assets/logo-64.png" class="mobile-logo" alt="">' +
          '<span class="sidebar-brand">xssxghjk</span>' +
        '</a>' +
        '<button class="mobile-nav-close" id="mobile-nav-close"' +
          ' aria-label="Close navigation">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" fill="none">' +
            '<path d="M2 2l10 10M12 2L2 12" stroke="currentColor"' +
              ' stroke-width="1.5" stroke-linecap="round"/>' +
          '</svg>' +
        '</button>' +
      '</div>' +
      '<div class="sidebar-nav">' + linksHtml + '</div>' +
      statsFooter;
    document.body.appendChild(drawer);

    // Wire up interactions
    var hamburgerBtn = document.getElementById('hamburger-btn');
    var closeBtn     = document.getElementById('mobile-nav-close');

    function openNav() {
      drawer.classList.add('open');
      overlay.classList.add('open');
      hamburgerBtn.setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }

    function closeNav() {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }

    hamburgerBtn.addEventListener('click', openNav);
    closeBtn.addEventListener('click', closeNav);
    overlay.addEventListener('click', closeNav);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  // ── Morning Routine Reminder ─────────────────────────────────────────────
  function checkMorningReminder(container) {
    var d = new Date();
    function p2(n) { return n < 10 ? '0' + n : '' + n; }
    var today = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    var dismissKey = 'nav_morning_r_' + today;
    if (sessionStorage.getItem(dismissKey)) return;

    var hasActive = false;
    try {
      var g = JSON.parse(localStorage.getItem('journal_goals') || '{}');
      hasActive = Object.keys(g).some(function(k) { return g[k] && g[k].status === 'active'; });
    } catch (e) {}
    if (!hasActive) return;

    var hasMorning = false;
    try {
      var en = JSON.parse(localStorage.getItem('journal_entries') || '{}');
      hasMorning = !!(en[today] && en[today].morning);
    } catch (e) {}
    if (hasMorning) return;

    var banner = document.createElement('div');
    banner.className = 'nav-morning-reminder';
    banner.id = 'nav-morning-reminder';
    banner.innerHTML =
      '<p><span style="opacity:0.65;margin-right:0.35em">&#9728;</span>' +
      'Morning routine not yet started &mdash; ' +
      '<a class="nav-morning-reminder-link" href="' + NAV_BASE + 'journal/">Open Journal</a></p>' +
      '<button class="nav-morning-reminder-dismiss" aria-label="Dismiss">&times;</button>';

    var mh = container.querySelector('.mobile-header');
    if (mh && mh.nextSibling) {
      container.insertBefore(banner, mh.nextSibling);
    } else {
      container.insertBefore(banner, container.firstChild);
    }

    banner.querySelector('.nav-morning-reminder-dismiss').addEventListener('click', function() {
      sessionStorage.setItem(dismissKey, '1');
      banner.remove();
    });

    var poll = setInterval(function() {
      try {
        if (sessionStorage.getItem(dismissKey) || !document.getElementById('nav-morning-reminder')) {
          clearInterval(poll);
          return;
        }
        var en2 = JSON.parse(localStorage.getItem('journal_entries') || '{}');
        if (en2[today] && en2[today].morning) {
          banner.remove();
          clearInterval(poll);
        }
      } catch (e) { clearInterval(poll); }
    }, 5000);
  }

  // ── Weekly Backup Reminder ───────────────────────────────────────────────
  function checkBackupReminder(container) {
    function isoWeekKey() {
      var d = new Date();
      var utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      var day = utc.getUTCDay() || 7;
      utc.setUTCDate(utc.getUTCDate() + 4 - day);
      var yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
      var wk = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
      return utc.getUTCFullYear() + '-W' + (wk < 10 ? '0' + wk : '' + wk);
    }

    var storageKey = 'nav_backup_w_' + isoWeekKey();
    if (localStorage.getItem(storageKey)) return;

    function doExport() {
      var data = {};
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          try { data[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { data[k] = localStorage.getItem(k); }
        }
      } catch (e) {}
      var d = new Date();
      function p2(n) { return n < 10 ? '0' + n : '' + n; }
      var iso = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
      var json = JSON.stringify(data, null, 2);
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'localstorage-' + iso + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      localStorage.setItem(storageKey, 'done');
      var banner = document.getElementById('nav-backup-reminder');
      if (banner) banner.remove();
    }

    var banner = document.createElement('div');
    banner.className = 'nav-backup-reminder';
    banner.id = 'nav-backup-reminder';
    banner.innerHTML =
      '<p><span style="opacity:0.55;margin-right:0.35em">&#128190;</span>' +
      'Weekly backup reminder &mdash; ' +
      '<button class="nav-backup-reminder-btn" id="nav-backup-download">Download backup</button></p>' +
      '<button class="nav-morning-reminder-dismiss" aria-label="Dismiss">&times;</button>';

    var morning = container.querySelector('#nav-morning-reminder');
    var mh = container.querySelector('.mobile-header');
    if (morning && morning.nextSibling) {
      container.insertBefore(banner, morning.nextSibling);
    } else if (mh && mh.nextSibling) {
      container.insertBefore(banner, mh.nextSibling);
    } else {
      container.insertBefore(banner, container.firstChild);
    }

    document.getElementById('nav-backup-download').addEventListener('click', doExport);

    banner.querySelector('.nav-morning-reminder-dismiss').addEventListener('click', function () {
      localStorage.setItem(storageKey, 'dismissed');
      banner.remove();
    });
  }

  // ── Calendar Event Reminders ─────────────────────────────────────────────
  function checkEventReminders() {
    var d = new Date();
    function p2(n) { return n < 10 ? '0' + n : '' + n; }
    var today = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());

    var events = [];
    try { events = JSON.parse(localStorage.getItem('cal_local_events') || '[]'); } catch(e) { return; }
    if (!events.length) return;

    var dueEvents = events.filter(function(ev) {
      if (!ev.reminderDays || !ev.startDate) return false;
      if (ev.startDate <= today) return false;
      if (localStorage.getItem('cal_reminder_dismissed_' + ev.id)) return false;
      var parts = ev.startDate.split('-');
      var evStart = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      var remDate = new Date(evStart.getTime());
      remDate.setDate(remDate.getDate() - ev.reminderDays);
      var remIso = remDate.getFullYear() + '-' + p2(remDate.getMonth() + 1) + '-' + p2(remDate.getDate());
      return remIso <= today;
    });

    if (!dueEvents.length) return;

    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    function fmtDate(iso) {
      var pts = iso.split('-');
      return months[parseInt(pts[1], 10) - 1] + ' ' + parseInt(pts[2], 10) + ', ' + pts[0];
    }
    function navEsc(str) {
      return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    var eventRows = dueEvents.map(function(ev) {
      var days = ev.reminderDays;
      var daysLabel = days === 1 ? 'Tomorrow' : 'In ' + days + ' days';
      return '<div class="nav-er-event">' +
        '<div class="nav-er-event-name">' + navEsc(ev.name) + '</div>' +
        '<div class="nav-er-event-date">' + fmtDate(ev.startDate) + ' — ' + daysLabel + '</div>' +
        '</div>';
    }).join('');

    var overlay = document.createElement('div');
    overlay.className = 'nav-event-reminder-overlay';
    var plural = dueEvents.length > 1 ? 's' : '';
    overlay.innerHTML =
      '<div class="nav-er-modal">' +
        '<div class="nav-er-header">' +
          '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M8 2a4.5 4.5 0 0 1 4.5 4.5c0 2.25.45 3.5 1.5 4.5h-12c1.05-1 1.5-2.25 1.5-4.5A4.5 4.5 0 0 1 8 2z"/>' +
            '<path d="M6.5 13a1.5 1.5 0 0 0 3 0"/>' +
          '</svg>' +
          'Event Reminder' + plural +
        '</div>' +
        eventRows +
        '<div class="nav-er-actions">' +
          '<a class="nav-er-btn-calendar" href="' + NAV_BASE + 'calendar/">Open Calendar</a>' +
          '<button class="nav-er-btn-dismiss">Dismiss</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    requestAnimationFrame(function() {
      requestAnimationFrame(function() { overlay.classList.add('open'); });
    });

    function dismissOverlay() {
      dueEvents.forEach(function(ev) {
        localStorage.setItem('cal_reminder_dismissed_' + ev.id, '1');
      });
      overlay.classList.remove('open');
      setTimeout(function() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 250);
    }

    overlay.querySelector('.nav-er-btn-dismiss').addEventListener('click', dismissOverlay);
    overlay.querySelector('.nav-er-btn-calendar').addEventListener('click', function() {
      dueEvents.forEach(function(ev) {
        localStorage.setItem('cal_reminder_dismissed_' + ev.id, '1');
      });
    });
    overlay.addEventListener('click', function(e) { if (e.target === overlay) dismissOverlay(); });
    document.addEventListener('keydown', function onEscReminder(e) {
      if (e.key === 'Escape' && overlay.parentNode) {
        dismissOverlay();
        document.removeEventListener('keydown', onEscReminder);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
