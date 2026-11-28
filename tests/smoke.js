// Walks the whole app like a new and then a returning parent: every setup step, the review screen,
// Back/Forward, search keys, the map, profile popup, chat menu, driving schedule, report and settings.
// Logs errors, sideways scroll, small touch targets (phones) and axe-core accessibility issues.
// Run: npm i playwright axe-core && node tests/smoke.js 390   (try 360, 390, 768, 1440; add "rm" for reduced motion)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const D = __dirname, OUT = path.join(D, 'screens'); fs.mkdirSync(OUT, { recursive: true });
const URL = 'file://' + path.join(D, '..', 'index.html');
let AXE = null; try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8') } catch (e) {}
const W = +(process.argv[2] || 390), H = W < 800 ? 844 : 900, RM = process.argv[3] === 'rm';
const log = (...a) => console.log(`[${W}${RM ? ' rm' : ''}]`, ...a);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: RM ? 'reduce' : 'no-preference', hasTouch: W < 800 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|ERR_/.test(m.text())) errs.push('console ' + m.text()) });
  const shot = n => p.screenshot({ path: path.join(OUT, `${W}${RM ? 'rm' : ''}-${n}.png`) });
  const wait = ms => p.waitForTimeout(ms);
  const over = async n => { const o = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (o[0] > o[1]) log('OVERFLOW', n, o) };
  const axe = async n => {
    if (!AXE) return;
    await p.addScriptTag({ content: AXE }).catch(() => {});
    const r = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] }); return r.violations.map(v => ({ id: v.id, n: v.nodes.length, t: v.nodes.slice(0, 3).map(x => x.target.join(' ') + ' :: ' + (x.any[0] && x.any[0].message || '').slice(0, 110)) })) });
    if (r.length) log('AXE', n, JSON.stringify(r, null, 1)); else log('axe ok', n);
  };
  const small = async n => { const r = await p.evaluate(() => [...document.querySelectorAll('button,a[href],[role=radio],input,select,summary')].filter(e => { const s = e.getBoundingClientRect(); return s.width > 0 && s.height > 0 && getComputedStyle(e).visibility !== 'hidden' && (s.height < 44 || s.width < 24) && !e.closest('.leaflet-control-attribution,.sr-only,.skip') }).map(e => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height) + ':' + (e.textContent || '').trim().slice(0, 18)).slice(0, 12)); if (r.length) log('SMALL', n, r.join(' | ')) };

  await p.goto(URL); await wait(1600); await shot('01-home'); await over('home'); await axe('home'); if (W < 800) await small('home');
  const meta = await p.evaluate(() => ({ lang: document.documentElement.lang, vp: !!document.querySelector('meta[name=viewport]'), cs: document.characterSet, og: !!document.querySelector('meta[property="og:image"]') }));
  log('meta', JSON.stringify(meta));
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await wait(700); await shot('02-home-bottom');
  await p.click('#go'); await wait(700); log('hash', await p.evaluate(() => location.hash));
  await shot('03-hs'); await over('hs'); await axe('hs');
  await p.fill('#search', '  DESERT  '); await wait(400); await shot('04-hs-search');
  log('results', await p.evaluate(() => document.querySelectorAll('#opts .row:not([hidden])').length), 'clear visible', await p.isVisible('#sx'));
  await p.fill('#search', 'dysart'); await wait(300); log('district match', await p.evaluate(() => document.querySelectorAll('#opts .row:not([hidden])').length));
  await p.fill('#search', 'millennium'); await wait(300);
  await p.press('#search', 'Enter'); await wait(900); log('after Enter', await p.evaluate(() => location.hash));
  await shot('05-program'); await axe('program');
  // back / forward
  await p.goBack(); await wait(700); log('back ->', await p.evaluate(() => location.hash), await p.textContent('#qh'));
  await p.goForward(); await wait(700); log('fwd ->', await p.evaluate(() => location.hash), await p.textContent('#qh'));
  await p.click('#opts .row[data-v="Welding Technology"]').catch(async () => { await p.click('#opts .row:not([hidden])') }); await wait(900);
  await shot('06-campus'); log('closest pill', await p.isVisible('.tagline'));
  await p.click('#opts .row'); await wait(900);
  await shot('07-session'); await axe('session');
  await p.click('#opts .row'); await p.click('[data-day="Tue"]'); await p.click('[data-day="Thu"]'); await wait(200);
  await p.click('#next'); await wait(900);
  await p.fill('#addr', '85338'); await wait(200); log('home hint', await p.textContent('#addrHint')); await shot('08-home');
  await p.click('#next'); await wait(900);
  await shot('09-rides'); log('ride options', await p.evaluate(() => [...document.querySelectorAll('#opts .row')].map(r => r.dataset.v).join(',')));
  await p.click('#opts .row[data-v="home"]'); await p.click('[data-trip="there"]'); await p.click('#next'); await wait(900);
  await p.click('#opts .row[data-v="both"]'); await wait(900);
  await shot('10-about');
  await p.click('#next'); await wait(300); log('empty errors', await p.textContent('#pnameErr'), '/', await p.textContent('#pkidErr'));
  await p.fill('#pname', 'maria lopez2'); await p.fill('#pkid', 'ava'); await p.click('#pbio'); await wait(200); log('bad name err', await p.textContent('#pnameErr'));
  await p.fill('#pname', 'maria  lopez'); await p.click('#pbio'); await wait(200); log('tc name', await p.inputValue('#pname'), await p.inputValue('#pkid'));
  await shot('11-about-filled'); await axe('about');
  await p.click('#next'); await wait(900);
  await shot('12-review'); await over('review'); await axe('review');
  await p.click('[data-edit="role"]'); await wait(800); log('edit role ->', await p.evaluate(() => location.hash), await p.textContent('#back'));
  await p.click('#opts .row[data-v="both"]'); await wait(900); log('back at', await p.evaluate(() => location.hash));
  await p.click('#next'); await wait(RM ? 900 : 3200);
  log('app hash', await p.evaluate(() => location.hash));
  await shot('13-matches'); await over('matches'); await axe('matches'); if (W < 800) await small('matches');
  log('filters', await p.evaluate(() => [...document.querySelectorAll('[data-flt]')].map(b => b.textContent).join(' | ')));
  log('sections', await p.evaluate(() => [...document.querySelectorAll('#side h3.sect')].map(b => b.textContent).join(' | ')), 'tiles', await p.evaluate(() => !!document.querySelector('.has-tiles')));
  await p.click('[data-flt="both"]'); await wait(400); await p.click('[data-flt="all"]'); await wait(400);
  // profile popup
  const nm = await p.$('#side .nmb'); await nm.focus(); await p.keyboard.press('Enter'); await wait(800); await shot('14-mini');
  log('mini', await p.isVisible('#gX'), await p.isVisible('#gFull'), await p.isVisible('#gRep'));
  await p.keyboard.press('Escape'); await wait(400); log('mini closed', !(await p.$('#gcard')), 'focus', await p.evaluate(() => document.activeElement.className));
  // pin click
  const pin = await p.$('path.pin'); if (pin) { await pin.click({ force: true }).catch(e => log('pin click fail', e.message.slice(0, 80))); await wait(700); log('pin -> mini', !!(await p.$('#gcard')), 'row on', await p.evaluate(() => !!document.querySelector('.fam.on'))); await p.click('#gX').catch(() => {}); await wait(400) } else log('NO PINS');
  // chat + menu
  await p.click('#side .cta'); await wait(900); await p.fill('#msgIn', 'Hi! Are you still looking?'); await p.press('#msgIn', 'Enter'); await wait(3200);
  await p.click('#cMore'); await wait(300); await shot('15-chatmenu');
  await p.click('[data-m="sched"]'); await wait(500); await p.click('[data-d="Mon"][data-w="me"]'); await p.click('[data-d="Wed"][data-w="them"]'); await wait(200); await shot('16-schedule'); await axe('schedule');
  await p.click('#scDone'); await wait(400); await shot('17-chat-sys');
  await p.click('#cMore'); await wait(200); await p.click('[data-m="rep"]'); await wait(400); await shot('18-report'); await axe('report');
  await p.keyboard.press('Escape'); await wait(300); log('modal closed', await p.evaluate(() => !document.querySelector('#modal').innerHTML), 'chat still open', !!(await p.$('#cfs')));
  await p.keyboard.press('Escape'); await wait(600);
  // settings
  await p.click('#setBtn'); await wait(700); await shot('19-settings'); await axe('settings'); await over('settings');
  log('settings tabs', await p.evaluate(() => [...document.querySelectorAll('.set-nav button')].length));
  await p.click('[data-sw="nEmail"]'); await wait(500); await shot('20-settings-notif');
  await p.keyboard.press('Escape'); await wait(500); log('focus after settings', await p.evaluate(() => document.activeElement.id));
  // reload: returning user deep link to /matches
  await p.reload(); await wait(1800); log('reload hash', await p.evaluate(() => location.hash), 'map', !!(await p.$('#map')));
  await p.goto(URL + '#/'); await wait(1200); await shot('21-home-returning'); log('returning buttons', await p.isVisible('#resume'), await p.isVisible('#edit'));
  await p.click('#edit'); await wait(800); log('edit ->', await p.evaluate(() => location.hash));
  await p.goto(URL + '#/safety'); await wait(800); await shot('22-safety'); await axe('safety'); await over('safety');
  console.log(`[${W}] ERRORS`, errs.length ? errs : 'none');
  await b.close();
})().catch(e => { console.error('FAIL', W, e.message); process.exit(1) });
