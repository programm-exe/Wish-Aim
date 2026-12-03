/* Wish&Aim: помощник для ссылок магазинов (Kaspi и Wildberries). Работает как Cloudflare Worker.
   GET ?u=<ссылка на товар>   -> {title, price, image, url}
   GET ?img=<адрес картинки>  -> сама картинка (с заголовком CORS)
   GET ?debug=1&u=...         -> что именно удалось прочитать (для проверки)
   Принимает только адреса этих магазинов, ничего не сохраняет. */

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const KASPI_HOST = /(^|\.)kaspi\.kz$/i;
const WB_HOST = /(^|\.)(wildberries\.(kz|ru|by|am|kg|uz|ge|az|md)|wb\.ru)$/i;
const PAGE_HOST = /(^|\.)(kaspi\.kz|wildberries\.(kz|ru|by|am|kg|uz|ge|az|md)|wb\.ru)$/i;
const IMG_HOST = /(^|\.)(cdn-kaspi\.kz|kaspi\.kz|wbbasket\.ru|wbcontent\.net)$/i;
const WB_API = /^(card\.wb\.ru|(www\.)?wildberries\.(kz|ru))$/i;
const MAX_IMG = 3 * 1024 * 1024;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Max-Age': '86400'
};
const json = (o, status) => new Response(JSON.stringify(o), {
  status: status || 200,
  headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, cors)
});

function okUrl(s, re) {
  try { const u = new URL(s); return u.protocol === 'https:' && re.test(u.hostname) ? u : null; } catch (e) { return null; }
}
/* идём по перенаправлениям сами, чтобы каждый шаг оставался на kaspi.kz */
async function get(url, re, extra) {
  let u = url;
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u.href, { redirect: 'manual', headers: Object.assign({ 'User-Agent': UA, 'Accept-Language': 'ru-RU,ru;q=0.9' }, extra || {}) });
    if (r.status >= 300 && r.status < 400) {
      const next = okUrl(new URL(r.headers.get('Location') || '', u).href, re);
      if (!next) throw new Error('redirect');
      u = next; continue;
    }
    return { res: r, url: u };
  }
  throw new Error('redirects');
}
function meta(html, prop) {
  const re1 = new RegExp('<meta[^>]+(?:property|name)=["\']' + prop + '["\'][^>]*content=["\']([^"\']*)["\']', 'i');
  const re2 = new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name)=["\']' + prop + '["\']', 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decode(m[1]) : '';
}
function decode(s) {
  return s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
}
function cleanTitle(t) {
  return t.replace(/^Купить\s+/i, '')
    .replace(/\s+в\s+[^–—|]+?\s*[–—-]\s*Магазин на Kaspi\.kz\s*$/i, '')
    .replace(/\s*[–—-]\s*Магазин на Kaspi\.kz\s*$/i, '')
    .replace(/\s*[–—-]\s*Kaspi\.kz\s*$/i, '').trim();
}
function num(v) { return parseInt(String(v == null ? '' : v).replace(/[^\d]/g, ''), 10) || 0; }
function parse(html, finalUrl) {
  /* название: несколько мест, берём первое непустое */
  const cand = [meta(html, 'og:title'), meta(html, 'twitter:title'), meta(html, 'title')];
  const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/i); if (h1) cand.push(decode(h1[1]));
  const tt = html.match(/<title[^>]*>([^<]+)<\/title>/i); if (tt) cand.push(decode(tt[1]));
  const jn = html.match(/"name"\s*:\s*"([^"]{3,200})"/); if (jn) cand.push(decode(jn[1]));
  let title = '';
  for (const c of cand) { const t = cleanTitle(c || ''); if (t && !/^(Kaspi|Магазин)/i.test(t)) { title = t; break; } }
  /* цена: мета, itemprop, JSON на странице */
  let price = num(meta(html, 'product:price:amount')) || num(meta(html, 'og:price:amount'));
  if (!price) { const m = html.match(/itemprop=["']price["'][^>]*content=["']([^"']+)["']/i) || html.match(/content=["']([^"']+)["'][^>]*itemprop=["']price["']/i); if (m) price = num(m[1]); }
  if (!price) { const m = html.match(/"(?:price|unitPrice|minPrice)"\s*:\s*"?(\d{2,9})/); if (m) price = num(m[1]); }
  let image = meta(html, 'og:image') || meta(html, 'twitter:image');
  const clean = new URL(finalUrl.href); clean.search = ''; clean.hash = ''; /* без sessionId и меток */
  return { title: title, price: price, image: image, url: clean.href };
}

/* ---- Wildberries ---- */
function wbBasket(vol) {
  const edges = [143, 287, 431, 719, 1007, 1061, 1115, 1169, 1313, 1601, 1655, 1919, 2045, 2189, 2405, 2621, 2837, 3053, 3269, 3485, 3701, 3917, 4133, 4349, 4565];
  for (let i = 0; i < edges.length; i++) if (vol <= edges[i]) return i + 1;
  return 26 + Math.floor((vol - 4566) / 216);
}
const pad2 = n => (n < 10 ? '0' : '') + n;
async function wbImage(id) {
  const vol = Math.floor(id / 100000), part = Math.floor(id / 1000), g = wbBasket(vol);
  const order = [g]; for (let d = 1; d <= 4; d++) { if (g - d > 0) order.push(g - d); order.push(g + d); }
  for (let n = 1; n <= 40 && order.length < 24; n++) if (order.indexOf(n) < 0) order.push(n);
  for (const n of order) {
    const url = 'https://basket-' + pad2(n) + '.wbbasket.ru/vol' + vol + '/part' + part + '/' + id + '/images/c516x688/1.webp';
    try { const r = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA } }); if (r.ok) return url; } catch (e) {}
  }
  return '';
}
function wbProduct(j) {
  const p = j && ((j.data && j.data.products && j.data.products[0]) || (j.products && j.products[0]));
  if (!p) return null;
  let price = 0;
  (p.sizes || []).forEach(s => { const x = s.price && (s.price.product || s.price.total || s.price.basic); if (x && (!price || x < price)) price = x; });
  if (!price) price = p.salePriceU || p.priceU || 0;
  return { title: String(p.name || '').trim(), price: Math.round(price / 100), brand: p.brand || '' };
}
async function wbData(u, debug) {
  const m = u.pathname.match(/\/catalog\/(\d{5,12})/) || u.search.match(/(?:nm|card)=(\d{5,12})/);
  if (!m) throw new Error('no_id');
  const id = parseInt(m[1], 10), tried = [];
  const urls = [
    'https://card.wb.ru/cards/v2/detail?appType=1&curr=kzt&dest=-1257786&spp=30&nm=' + id,
    'https://card.wb.ru/cards/v1/detail?appType=1&curr=kzt&dest=-1257786&spp=30&nm=' + id,
    'https://card.wb.ru/cards/detail?appType=1&curr=kzt&dest=-1257786&nm=' + id
  ];
  let prod = null;
  for (const a of urls) {
    try {
      const r = await fetch(a, { headers: { 'User-Agent': UA, Accept: 'application/json', 'Accept-Language': 'ru-RU,ru;q=0.9', Origin: 'https://www.wildberries.kz', Referer: 'https://www.wildberries.kz/' } });
      tried.push(a.split('?')[0].slice(8) + ' -> ' + r.status);
      if (r.ok) { prod = wbProduct(await r.json()); if (prod) break; }
    } catch (e) { tried.push(a.split('?')[0].slice(8) + ' -> error'); }
  }
  const image = await wbImage(id);
  const clean = new URL('https://www.wildberries.kz/catalog/' + id + '/detail.aspx');
  const d = { title: prod ? prod.title : '', price: prod ? prod.price : 0, image: image, url: clean.href };
  if (debug) d.tried = tried;
  return d;
}

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'GET') return json({ error: 'method' }, 405);
    const q = new URL(req.url).searchParams;
    try {
      if (q.get('img')) {
        const u = okUrl(q.get('img'), IMG_HOST);
        if (!u) return json({ error: 'bad_image_url' }, 400);
        const { res } = await get(u, IMG_HOST, { Accept: 'image/*' });
        const type = res.headers.get('Content-Type') || '';
        if (!res.ok || !/^image\//.test(type)) return json({ error: 'not_image' }, 502);
        const buf = await res.arrayBuffer();
        if (buf.byteLength > MAX_IMG) return json({ error: 'too_big' }, 502);
        return new Response(buf, { headers: Object.assign({ 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' }, cors) });
      }
      const u = okUrl(q.get('u') || '', PAGE_HOST);
      if (!u) return json({ error: 'only_kaspi' }, 400);
      if (WB_HOST.test(u.hostname)) {
        const d = await wbData(u, !!q.get('debug'));
        if (!d.title && !d.price && !d.image) return json(Object.assign({ error: 'nothing_found' }, q.get('debug') ? { tried: d.tried } : {}), 502);
        return json(d);
      }
      const { res, url } = await get(u, PAGE_HOST, { Accept: 'text/html' });
      if (!res.ok) return json({ error: 'page_' + res.status }, 502);
      const html = (await res.text()).slice(0, 600000);
      const d = parse(html, url);
      if (q.get('debug')) {
        const names = (html.match(/<meta[^>]+(?:property|name)=["'][^"']+["']/gi) || []).map(x => x.replace(/^.*(?:property|name)=/i, '')).slice(0, 60);
        return json({ parsed: d, status: res.status, length: html.length, finalUrl: url.href, title: (html.match(/<title[^>]*>([^<]*)/i) || [])[1] || '', metas: names, head: html.slice(0, 1500) });
      }
      if (!d.title && !d.price && !d.image) return json({ error: 'nothing_found' }, 502);
      return json(d);
    } catch (e) {
      return json({ error: 'fetch_failed' }, 502);
    }
  }
};

