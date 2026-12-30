'use strict';
/* الصفحة لا تحتوي رابط الداشبورد. يصلها بعد علامة # (لا يُرسل للخادم) ويُحفظ على الجهاز نفسه فقط. */
(function () {
  var KEY = 'dash_id', ID = /AKfycb[\w-]{40,120}/;
  var $ = function (i) { return document.getElementById(i); };
  var show = function (i, on) { $(i).hidden = !on; };
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var standalone = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) {
    return matchMedia('(display-mode: ' + m + ')').matches;
  });
  var pick = function (s) { var m = ID.exec(String(s || '')); return m ? m[0] : ''; };
  var read = function () { try { return pick(localStorage.getItem(KEY)); } catch (e) { return ''; } };
  var write = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };

  var id = pick(location.hash) || read();
  if (id) write(id);
  // الآيفون يحفظ عنوان الصفحة الحالي عند عدم وجود manifest، فيبقى الرابط بعد # معه
  if (isIOS) { $('mf').remove(); if (id && !standalone) history.replaceState(null, '', '#' + id); }

  var prompt = null, waiting = false, box = $('install');

  function openApp() {
    show('setup', false); show('app', true);
    if ($('app').firstChild) return;
    var f = document.createElement('iframe');
    f.title = 'داشبورد مبيعات';
    f.allow = 'clipboard-write; fullscreen';
    f.src = 'https://script.google.com/macros/s/' + id + '/exec?app=1';
    $('app').className = 'wait';
    f.addEventListener('load', function () { $('app').className = ''; });
    $('app').appendChild(f);
  }
  function askInstall() {
    waiting = false; box.disabled = false; box.textContent = 'تثبيت التطبيق';
    var p = prompt; prompt = null;
    p.prompt();
    p.userChoice.then(function (c) { if (c.outcome === 'accepted') installed(); });
  }
  function installed() { show('install', false); show('manual', false); show('done', true); }

  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); prompt = e; show('manual', false);
    if (waiting) { waiting = false; box.disabled = false; box.textContent = 'تثبيت التطبيق'; }
  });
  addEventListener('appinstalled', installed);

  box.addEventListener('click', function () {
    if (isIOS) { show('ios', true); return; }
    if (prompt) { askInstall(); return; }
    waiting = true; box.disabled = true; box.textContent = 'لحظة…';
    setTimeout(function () {
      if (!waiting) return;
      waiting = false; box.disabled = false; box.textContent = 'تثبيت التطبيق'; show('manual', true);
    }, 4000);
  });
  $('open').addEventListener('click', openApp);
  $('save').addEventListener('click', function () {
    var v = pick($('link').value);
    show('bad', !v);
    if (v) { id = v; write(v); openApp(); }
  });

  if (id && standalone) openApp();
  else { show('setup', true); show(id ? 'installBox' : 'linkBox', true); if (id && isIOS) { show('install', false); show('ios', true); } }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
