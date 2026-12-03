/* Wish&Aim: синхронизация между устройствами через Firebase (вход Google + Firestore).
   Приложение работает и без входа: список хранится на устройстве, а облако только копирует его.
   У каждого человека свой Google-аккаунт и свои данные: users/{его uid}/items/... */
(function () {
'use strict';

var CFG = {
  apiKey: 'AIzaSyByVuRjBfr9eHTsmUB-ydEn2qBpN615ahk',
  authDomain: 'wish-aim.firebaseapp.com',
  projectId: 'wish-aim',
  storageBucket: 'wish-aim.firebasestorage.app',
  messagingSenderId: '124161765220',
  appId: '1:124161765220:web:0671e43b7197b574ac9471'
};
var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
var LS_ON = 'wishaim.sync.on', LS_UID = 'wishaim.sync.uid';
var KINDS = [['w', 'wishes'], ['c', 'cats'], ['e', 'events']];
var NAME = { w: 'wishes', c: 'cats', e: 'events' };
var COLORS = ['pink', 'peach', 'butter', 'mint', 'sky', 'lilac'];
var MAXJ = 900000; /* документ Firestore не больше ~1 МБ */

var SNAP = {};       /* ключ -> {j: json без _u, u: время правки} состояние, которое уже учтено */
var dirty = {};      /* ключи, которые нужно отправить в облако */
var inited = false, pushT = null;
var fb = null, auth = null, db = null, col = null, unsub = null, gotFirst = false, remoteU = {};
var sdkState = 0;    /* 0 не грузили, 1 грузится, 2 готов, -1 не вышло */
var pendingUser = null;
var st = { state: 'off', user: null, last: 0, msg: '' };
var warned = false;

function A() { return window.WishApp; }
function S() { return A().get(); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function jsonOf(it) { var c = {}; for (var k in it) if (k !== '_u') c[k] = it[k]; return JSON.stringify(c); }
function each(s, fn) { KINDS.forEach(function (k) { (s[k[1]] || []).forEach(function (it) { fn(k[0] + ':' + it.id, it, k[0]); }); }); }
function find(s, kind, id) { var a = s[NAME[kind]] || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return i; return -1; }
function docId(key) { return key.charAt(0) + '_' + encodeURIComponent(key.slice(2)); }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

/* ---------- учёт правок: вызывается из save() перед записью на устройство ---------- */
function init(s) {
  if (!s.tomb || typeof s.tomb !== 'object') s.tomb = {};
  SNAP = {};
  each(s, function (key, it) { it._u = Number(it._u) || 0; SNAP[key] = { j: jsonOf(it), u: it._u }; });
  inited = true;
}
function stamp(s) {
  if (!inited) return;
  if (!s.tomb || typeof s.tomb !== 'object') s.tomb = {};
  var seen = {}, now = Date.now();
  each(s, function (key, it) {
    seen[key] = 1;
    var j = jsonOf(it), p = SNAP[key];
    if (!p) { it._u = now; SNAP[key] = { j: j, u: now }; dirty[key] = 1; delete s.tomb[key]; }
    else if (p.j !== j) { it._u = now; SNAP[key] = { j: j, u: now }; dirty[key] = 1; }
    else it._u = p.u;
  });
  Object.keys(SNAP).forEach(function (key) {
    if (!seen[key]) { s.tomb[key] = now; delete SNAP[key]; dirty[key] = 1; }
  });
  schedule();
}

/* ---------- отправка ---------- */
function schedule() { if (!col || pushT) return; pushT = setTimeout(flush, 500); }
function flush() {
  pushT = null;
  if (!col) return;
  var s = S(), keys = Object.keys(dirty); dirty = {};
  keys.forEach(function (key) {
    var kind = key.charAt(0), id = key.slice(2), i = find(s, kind, id), doc;
    if (i > -1) {
      var it = s[NAME[kind]][i], j = jsonOf(it);
      if (j.length > MAXJ) { if (!warned) { warned = true; A().toast('Фото слишком большое для синхронизации, оно останется только на этом устройстве'); } return; }
      doc = { k: kind, id: id, j: j, u: it._u || 0, x: false };
    } else {
      var u = s.tomb[key]; if (!u) return;
      doc = { k: kind, id: id, j: '', u: u, x: true };
    }
    col.doc(docId(key)).set(doc).catch(function (e) { fail(e); });
  });
}
function fail(e) {
  var c = e && e.code || '';
  st.state = 'error';
  st.msg = c === 'permission-denied' ? 'Нет доступа к облаку: проверьте правила Firestore' : 'Не удалось синхронизировать';
  paint();
}

/* ---------- получение ---------- */
function clean(kind, it, id) {
  if (!it || typeof it !== 'object' || Array.isArray(it)) return null;
  it.id = id;
  var str = function (v) { return typeof v === 'string' ? v : ''; };
  if (kind === 'w') {
    if (typeof it.name !== 'string' || !Array.isArray(it.cats)) return null;
    it.cats = it.cats.filter(function (x) { return typeof x === 'string'; });
    it.t = Number(it.t) || 0; it.price = Number(it.price) || 0;
    if (['low', 'mid', 'high'].indexOf(it.prio) < 0) it.prio = 'mid';
    if (['want', 'reserved', 'bought', 'gifted'].indexOf(it.status) < 0) it.status = 'want';
    ['notes', 'link', 'date', 'eventId', 'photo', 'doneDate', 'doneNote', 'donePhoto'].forEach(function (f) { it[f] = str(it[f]); });
    it.pinned = !!it.pinned;
  } else if (kind === 'c') {
    if (typeof it.name !== 'string') return null;
    if (COLORS.indexOf(it.color) < 0) it.color = 'lilac';
    if (!A().iconOk(it.icon)) it.icon = 'tag';
  } else {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str(it.date))) return null;
    it.title = str(it.title) || 'Событие';
    it.type = it.type === 'birthday' ? 'birthday' : 'holiday';
    if (['none', 'day', 'week'].indexOf(it.remind) < 0) it.remind = 'none';
  }
  return it;
}
function applyRemote(s, d) {
  if (!d || !NAME[d.k] || typeof d.id !== 'string' || typeof d.u !== 'number') return false;
  var kind = d.k, key = kind + ':' + d.id, arr = s[NAME[kind]], i = find(s, kind, d.id), u = d.u;
  remoteU[key] = u;
  var local = i > -1 ? arr[i] : null, item = null;
  if (!d.x) { try { item = clean(kind, JSON.parse(d.j), d.id); } catch (e) { item = null; } if (!item) return false; }
  if (local) {
    var lu = local._u || 0;
    if (u > lu) {
      if (d.x) { arr.splice(i, 1); delete SNAP[key]; s.tomb[key] = u; }
      else { item._u = u; arr[i] = item; SNAP[key] = { j: jsonOf(item), u: u }; delete s.tomb[key]; }
      return true;
    }
    if (u < lu) dirty[key] = 1;
    return false;
  }
  var tu = s.tomb[key];
  if (tu != null && tu >= u) { if (!d.x || tu > u) dirty[key] = 1; return false; }
  if (d.x) { s.tomb[key] = u; return false; }
  item._u = u; arr.push(item); SNAP[key] = { j: jsonOf(item), u: u }; delete s.tomb[key];
  return true;
}
function reconcile(s) {
  each(s, function (key, it) { var r = remoteU[key]; if (r === undefined || (it._u || 0) > r) dirty[key] = 1; });
  Object.keys(s.tomb || {}).forEach(function (key) { var r = remoteU[key]; if (r !== undefined && s.tomb[key] > r) dirty[key] = 1; });
  schedule();
}
function onSnap(snap) {
  var s = S(), changed = false, first = !gotFirst;
  gotFirst = true;
  snap.docChanges().forEach(function (ch) {
    if (ch.type === 'removed') return;
    if (applyRemote(s, ch.doc.data())) changed = true;
  });
  if (first) reconcile(s);
  if (snap.metadata && snap.metadata.fromCache && navigator.onLine === false) { st.state = 'offline'; }
  else { st.state = 'ok'; st.last = Date.now(); st.msg = ''; }
  if (changed) A().commit();
  if (!first || !changed) paint();
  if (Object.keys(dirty).length) schedule();
}

/* ---------- подключение ---------- */
function loadScript(src, cb) {
  var el = document.createElement('script');
  el.src = src; el.async = false;
  el.onload = function () { cb(true); };
  el.onerror = function () { cb(false); };
  document.head.appendChild(el);
}
function ensureSdk(cb) {
  if (window.firebase && window.firebase.firestore && window.firebase.auth) { sdkState = 2; return cb && cb(true); }
  if (sdkState === 1) return;
  sdkState = 1;
  var list = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js'], i = 0;
  (function next() {
    if (i >= list.length) { sdkState = 2; return cb && cb(true); }
    loadScript(SDK + list[i++], function (ok) {
      if (!ok) { sdkState = -1; st.state = lsGet(LS_ON) === '1' ? 'offline' : 'off'; paint(); return cb && cb(false); }
      next();
    });
  })();
}
function boot() {
  fb = window.firebase;
  if (!fb.apps.length) fb.initializeApp(CFG);
  auth = fb.auth(); db = fb.firestore();
  auth.onAuthStateChanged(onUser);
}
function startup() { ensureSdk(function (ok) { if (ok && !auth) boot(); }); }
function hasData() { return S().wishes.length > 0; }
function onUser(user) {
  if (!user) { stopListen(); st.user = null; st.state = 'off'; paint(); return; }
  var last = lsGet(LS_UID);
  if (last && last !== user.uid && hasData()) {
    pendingUser = user; st.user = user; st.state = 'off'; paint();
    A().sheet('<h2>Другой аккаунт</h2><p style="margin:0">На этом устройстве остался список из другого аккаунта. Что с ним сделать?</p>' +
      '<div class="actions"><button class="btn" data-a="sync-fresh">Начать с чистого списка</button><button class="btn primary" data-a="sync-merge">Добавить к этому аккаунту</button></div>' +
      '<p class="hint">«Чистый список» удалит желания с этого устройства (в облаке прошлого аккаунта они останутся). «Добавить» перенесёт их в облако нового аккаунта.</p>');
    return;
  }
  listen(user);
}
function listen(user) {
  stopListen();
  lsSet(LS_UID, user.uid); lsSet(LS_ON, '1');
  st.user = user; st.state = 'syncing'; st.msg = ''; paint();
  gotFirst = false; remoteU = {}; dirty = {};
  col = db.collection('users').doc(user.uid).collection('items');
  unsub = col.onSnapshot(onSnap, function (e) { fail(e); });
}
function stopListen() { if (unsub) { try { unsub(); } catch (e) {} } unsub = null; col = null; clearTimeout(pushT); pushT = null; }

function signIn() {
  if (sdkState !== 2 || !auth) { A().toast('Подключаюсь к Google, нажмите ещё раз через секунду'); ensureSdk(function (ok) { if (ok && !auth) boot(); }); return; }
  var p = new fb.auth.GoogleAuthProvider();
  st.state = 'signing'; paint();
  auth.signInWithPopup(p).catch(function (e) {
    var c = e && e.code || '';
    st.state = 'off'; paint();
    if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') { auth.signInWithRedirect(p); return; }
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
    if (c === 'auth/unauthorized-domain') { A().toast('Этот адрес не добавлен в Firebase: Authentication → Settings → Authorized domains'); return; }
    if (c === 'auth/network-request-failed') { A().toast('Нет сети, войти не получилось'); return; }
    A().toast('Не удалось войти');
  });
}
function signOut() {
  stopListen(); lsSet(LS_ON, '0');
  if (auth) auth.signOut().catch(function () {});
  st.user = null; st.state = 'off'; paint();
  A().toast('Вы вышли. Список остался на этом устройстве');
}
function act(a) {
  if (a === 'sync-in') signIn();
  else if (a === 'sync-out') signOut();
  else if (a === 'sync-fresh' || a === 'sync-merge') {
    var u = pendingUser; pendingUser = null; A().closeSheet();
    if (!u) return;
    if (a === 'sync-fresh') {
      A().resetLocal();
      var s = S(); s.tomb = {}; dirty = {}; SNAP = {};
      each(s, function (key, it) { it._u = 0; SNAP[key] = { j: jsonOf(it), u: 0 }; });
      A().commit();
    }
    listen(u);
  }
}

/* ---------- экран «Профиль» ---------- */
function paint() { if (A() && A().refreshProfile) A().refreshProfile(); }
function when(t) { var d = new Date(t), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); }
function html() {
  if (sdkState === 0) startup();
  var svg = A().svg, u = st.user;
  if (!u) {
    var busy = st.state === 'signing';
    return '<div class="sectitle">Синхронизация</div>' +
      '<div class="row"><span class="bub k-sky">' + svg('cloud') + '</span><span class="grow"><b>Список на всех устройствах</b><small>Войдите через Google, и желания будут одинаковыми на телефоне и компьютере. У каждого аккаунта свои данные.</small></span></div>' +
      '<button class="btn primary block" data-a="sync-in"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Входим…' : 'Войти через Google') + '</button>';
  }
  var line = st.state === 'ok' ? 'Синхронизировано в ' + when(st.last)
    : st.state === 'syncing' ? 'Синхронизируем…'
    : st.state === 'offline' ? 'Нет сети: изменения отправятся позже'
    : st.state === 'error' ? esc(st.msg) : 'Подключаемся…';
  return '<div class="sectitle">Синхронизация</div>' +
    '<div class="row"><span class="bub k-mint">' + svg('cloud') + '</span><span class="grow"><b>' + esc(u.email || u.displayName || 'Аккаунт Google') + '</b><small>' + line + '</small></span></div>' +
    '<button class="btn block" data-a="sync-out">Выйти</button>' +
    '<p class="hint">После выхода список останется на этом устройстве, но перестанет обновляться.</p>';
}

window.WishSync = {
  init: init, stamp: stamp, act: act, html: html,
  on: function () { return !!st.user; },
  _state: function () { return { st: st, snap: SNAP, dirty: dirty }; }
};

if (lsGet(LS_ON) === '1') { try { startup(); } catch (e) {} }
})();
