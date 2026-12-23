/* Chinese tree only: help the sender get the tree to a friend in WeChat with names and blessing.
   The card address is tree.xylabai.com/s; its page title reads <sender>送<recipient>一个圣诞🎄祝福.
   WeChat often turns links into plain text (pasted links, some share sheets, pages opened from a
   chat), so inside WeChat the sender makes a greeting picture with a QR code instead: the picture
   can be long-pressed and forwarded, and the friend scans it to open the tree. The QR uses the
   short form /s?p=<base64url> so it stays scannable with a long blessing. */
(() => {
  const CARD = 'https://tree.xylabai.com/s';
  const $ = (id) => document.getElementById(id);
  const sheet = $('shareSheet'), url = $('shareUrl'), to = $('shareTo'), from = $('shareFrom');
  const oldSend = $('shareSend'), oldCopy = $('copyUrl');
  const box = sheet && sheet.querySelector('.linkbox');
  if (!sheet || !url || !oldSend || !oldCopy || !box) return;
  const ua = navigator.userAgent;
  const inWeChat = /MicroMessenger/i.test(ua);
  const canShare = typeof navigator.share === 'function' && !inWeChat && !/\bQQ\//i.test(ua);
  // wechat: make a greeting picture with a QR code (WeChat turns links opened from a chat into plain text).
  // share: the phone's share sheet, with the picture as a second way. copy: desktop, copy plus the picture.
  const mode = inWeChat ? 'wechat' : canShare ? 'share' : 'copy';
  const T = {
    zh: {
      head: '把圣诞树发给朋友', send: '发给朋友', image: '生成贺卡图片', copy: '复制链接',
      wechat: '点「生成贺卡图片」，长按图片「发送给朋友」。朋友长按图片「识别图中二维码」，就能打开写着名字的圣诞树。',
      share: '点「发给朋友」，在分享菜单里选微信。要是对方收到的只是一行网址，就点「生成贺卡图片」，保存后发到微信。',
      copyNote: '复制的链接粘贴到微信只会显示一行网址。也可以点「生成贺卡图片」，保存后发到微信。',
      copied: '链接已复制。', manual: '没能自动复制，请长按链接选「复制」。', cancel: '未发送。',
      msg: '祝福语（可不填，不填就用默认的）',
      cardTip: '长按图片 →「发送给朋友」，朋友长按图片识别二维码就能打开圣诞树。',
      cardTipSave: '长按图片保存到相册，再在微信里发给朋友，朋友长按图片识别二维码就能打开圣诞树。',
      cardTip2: '也可以长按图片选「识别图中二维码」，圣诞树打开后点右上角「⋯」→「转发给朋友」，有时能发成卡片（卡片标题不带名字，点开有名字和祝福）。',
      scan: '长按识别二维码 · 打开圣诞树', making: '正在生成…', close: '关闭',
    },
    en: {
      head: 'Send the tree to a friend', send: 'Send', image: 'Make a greeting picture', copy: 'Copy link',
      wechat: 'Tap Make a greeting picture, then press and hold the picture and choose Send to Chat. Your friend presses and holds it to scan the QR code and open the tree.',
      share: 'Tap Send and pick WeChat. If it arrives as a plain link, tap Make a greeting picture, save it and send it in WeChat.',
      copyNote: 'A copied link pasted into WeChat shows as a plain link. You can also make a greeting picture, save it and send it in WeChat.',
      copied: 'Link copied.', manual: 'Could not copy automatically. Press and hold the link to copy it.', cancel: 'Not sent.',
      msg: 'Your blessing (optional; leave it empty to keep the default)',
      cardTip: 'Press and hold the picture → Send to Chat. Your friend presses and holds it to scan the QR code and open the tree.',
      cardTipSave: 'Press and hold the picture to save it, then send it in WeChat. Your friend presses and holds it to scan the QR code.',
      cardTip2: 'Or press and hold → Scan QR code; once the tree opens, tap ⋯ → Send to Chat. This sometimes sends a card (its title has no names; the tree inside does).',
      scan: 'Scan to open the tree', making: 'Making…', close: 'Close',
    },
  };
  const L = () => (document.documentElement.lang === 'en' ? 'en' : 'zh');
  const t = (k) => T[L()][k];

  // Fresh buttons, so the shared tree script's own send/copy handlers (which share the page link) don't run here.
  const send = oldSend.cloneNode(false); send.removeAttribute('data-i18n'); oldSend.replaceWith(send);
  const copy = oldCopy.cloneNode(false); copy.removeAttribute('data-i18n'); oldCopy.replaceWith(copy);
  const tip = document.createElement('p'); tip.className = 'note share-tip';
  const msg = document.createElement('p'); msg.className = 'note share-msg'; msg.setAttribute('role', 'status');
  const css = document.createElement('style');
  css.textContent = '#shareSheet .share-tip{margin:8px 0 0;color:var(--ink);white-space:pre-line}#shareSheet .share-msg{margin:4px 0 0;min-height:1.2em}#shareSheet .send-row{margin:6px 0 8px}#shareSheet .send-row button{width:100%;justify-content:center;font-size:15px;padding:9px 14px}#shareSheet .linkbox[hidden]{display:none}#shareSheet .img-row{margin:6px 0 0}#shareSheet .img-row button{width:100%;justify-content:center;background:none;color:var(--ink);border:1px solid var(--line)}#shareSheet.wechat .img-row button{background:#aa3a29;color:#fff3db;border-color:#a13123;font-size:15px;padding:9px 14px}.xcard{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:rgba(36,22,13,.97);color:#fdf1dd;text-align:center;font:14px/1.6 var(--song,serif)}.xcard[hidden]{display:none}.xcard img{max-width:min(92vw,460px);max-height:70vh;width:auto;height:auto;box-shadow:0 8px 30px rgba(0,0,0,.4);-webkit-touch-callout:default;user-select:auto}.xcard p{margin:0;max-width:460px}.xcard small{opacity:.8;max-width:460px}.xcard button{border:1px solid #ecc990;background:none;color:#fdf1dd;font:14px var(--song,serif);padding:6px 18px;cursor:pointer}#shareSheet .share-msgbox{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted);margin:4px 0 6px}#shareSheet .share-msgbox textarea{font:inherit;font-size:16px;line-height:1.5;padding:6px 8px;border-radius:2px;border:1px solid var(--line);background:#fffaf3;color:var(--ink);resize:vertical;min-height:4.6em}#shareSheet .share-count{align-self:flex-end;font-size:11px}';
  document.head.append(css);

  const MSG_MAX = 120;
  const chars = (v) => Array.from(v || '');
  const cleanMsg = (v) => {
    const s = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
      .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return chars(s).slice(0, MSG_MAX).join('').trim();
  };
  const wrap = document.createElement('label'); wrap.className = 'share-msgbox';
  const cap = document.createElement('span');
  const area = document.createElement('textarea'); area.id = 'shareMsg'; area.rows = 3; area.autocomplete = 'off';
  const count = document.createElement('small'); count.className = 'share-count';
  wrap.append(cap, area, count);
  const names = sheet.querySelector('.names'); (names || box).after(wrap);
  const body = document.querySelector('#letter .lbody');
  const countUp = () => {
    let a = chars(area.value);
    if (a.length > MSG_MAX) { area.value = a.slice(0, MSG_MAX).join(''); a = chars(area.value); }
    count.textContent = a.length + ' / ' + MSG_MAX;
  };

  const row = send.closest('.row');
  if (row) { row.classList.add('send-row'); box.before(row); }
  const imgRow = document.createElement('div'); imgRow.className = 'row img-row';
  const imgBtn = document.createElement('button'); imgBtn.type = 'button'; imgBtn.id = 'shareImage'; imgRow.append(imgBtn);
  sheet.classList.add(mode);
  if (mode === 'wechat') { box.hidden = true; if (row) row.hidden = true; box.before(imgRow); } // copying here only gives a plain link
  else box.after(imgRow);
  imgRow.after(tip, msg);

  const cardLink = (hold) => {
    let colour = '';
    try { colour = new URL(location.href).hash.slice(1); } catch (_) {}
    const u = new URL(CARD);
    const a = (to.value || '').trim().slice(0, 20), b = (from.value || '').trim().slice(0, 20);
    if (a) u.searchParams.set('to', a);
    if (b) u.searchParams.set('from', b);
    const m = cleanMsg(area.value);
    if (m) u.searchParams.set('msg', m);
    if (/^[A-Za-z]{1,24}$/.test(colour)) u.searchParams.set('c', colour);
    if (hold) u.searchParams.set('hold', '1');
    return u.href;
  };
  // The friend's side: show the sender's own blessing, if the link carries one.
  let theirs = '';
  try { theirs = cleanMsg(new URL(location.href).searchParams.get('msg')); } catch (_) {}
  let stockText = body ? body.textContent : '';
  if (body && theirs) { body.removeAttribute('data-i18n'); body.textContent = theirs; }

  const head = sheet.querySelector('h3'); if (head) head.removeAttribute('data-i18n');
  const render = () => {
    if (head) head.textContent = t('head');
    cap.textContent = t('msg');
    area.placeholder = stockText;
    countUp();
    send.hidden = mode !== 'share';
    send.textContent = t('send');
    copy.textContent = t('copy');
    imgBtn.textContent = t('image');
    tip.textContent = t(mode === 'copy' ? 'copyNote' : mode);
  };
  const sync = () => { url.value = cardLink(false); };

  // ---------- greeting picture with a QR code ----------
  const b64u = (str) => { const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach((x) => { bin += String.fromCharCode(x); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fields = () => {
    let colour = ''; try { colour = new URL(location.href).hash.slice(1); } catch (_) {}
    return { a: (to.value || '').trim().slice(0, 20), b: (from.value || '').trim().slice(0, 20), m: cleanMsg(area.value), c: /^[A-Za-z]{1,24}$/.test(colour) ? colour : '' };
  };
  const qrLink = () => { const f = fields(); return CARD + '?p=' + b64u([f.a, f.b, f.m, f.c].join('\u001f').replace(/\u001f+$/, '')); };
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  function wrapLines(g, text, width) {
    const out = [];
    String(text).split('\n').forEach((para) => {
      let line = '';
      for (const ch of Array.from(para)) {
        if (g.measureText(line + ch).width > width && line) { out.push(line); line = ch; } else line += ch;
      }
      out.push(line);
    });
    return out;
  }
  async function makeCard() {
    const f = fields();
    const W = 900, pad = 50, inner = W - pad * 2;
    const title = `${f.b}送${f.a || '你'}一个圣诞🎄祝福`;
    const words = f.m || '梅梢栖雀，松间灯火。\n轻触树上的中国结，拆开一份圣诞祝福。';
    const qr = window.qrcode(0, 'M'); qr.addData(qrLink()); qr.make();
    let q = qr;
    if (q.getModuleCount() > 73) { q = window.qrcode(0, 'L'); q.addData(qrLink()); q.make(); }
    const n = q.getModuleCount(), cell = Math.max(4, Math.floor(640 / (n + 8))), qs = cell * (n + 8);
    const g0 = document.createElement('canvas').getContext('2d');
    const serif = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
    g0.font = `600 50px ${serif}`; const tl = wrapLines(g0, title, inner);
    g0.font = `34px ${serif}`; const wl = wrapLines(g0, words, inner - 40);
    const art = await loadImg('christmas-og.jpg').catch(() => null);
    const artH = art ? Math.round(inner * art.height / art.width) : 0;
    const H = pad + artH + 50 + tl.length * 66 + 20 + wl.length * 52 + 40 + qs + 90 + pad;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#f6ead5'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#b48a5f'; g.lineWidth = 3; g.strokeRect(18, 18, W - 36, H - 36);
    g.strokeStyle = '#976b43'; g.lineWidth = 1.5; g.strokeRect(28, 28, W - 56, H - 56);
    let y = pad;
    if (art) { g.drawImage(art, pad, y, inner, artH); y += artH; }
    y += 50; g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillStyle = '#8e2b20'; g.font = `600 50px ${serif}`; tl.forEach((l) => { g.fillText(l, W / 2, y); y += 66; });
    y += 20; g.fillStyle = '#553529'; g.font = `34px ${serif}`; wl.forEach((l) => { g.fillText(l, W / 2, y); y += 52; });
    y += 40;
    const x0 = (W - qs) / 2; g.fillStyle = '#ffffff'; g.fillRect(x0, y, qs, qs); g.fillStyle = '#1d120c';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x0 + (c + 4) * cell, y + (r + 4) * cell, cell, cell);
    y += qs + 26; g.fillStyle = '#774d39'; g.font = `30px ${serif}`; g.fillText(t('scan'), W / 2, y);
    g.font = `22px ${serif}`; g.fillText('xylabai.com', W / 2, y + 42);
    return cv.toDataURL('image/png');
  }
  const over = document.createElement('div'); over.className = 'xcard'; over.hidden = true;
  const pic = document.createElement('img'); pic.alt = '';
  const p1 = document.createElement('p'); const p2 = document.createElement('small');
  const shut = document.createElement('button'); shut.type = 'button';
  over.append(pic, p1, p2, shut); document.body.append(over);
  shut.addEventListener('click', () => { over.hidden = true; });
  over.addEventListener('click', (e) => { if (e.target === over) over.hidden = true; });
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((ev) => over.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
  imgBtn.addEventListener('click', async () => {
    imgBtn.disabled = true; imgBtn.textContent = t('making');
    try {
      pic.src = await makeCard();
      pic.alt = t('image');
      p1.textContent = t(mode === 'wechat' ? 'cardTip' : 'cardTipSave');
      p2.textContent = mode === 'wechat' ? t('cardTip2') : '';
      shut.textContent = t('close');
      over.hidden = false;
    } catch (_) { msg.textContent = t('manual'); }
    imgBtn.disabled = false; imgBtn.textContent = t('image');
  });

  async function copyLink() {
    sync(); const link = url.value; let ok = false;
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(link); ok = true; } } catch (_) {}
    if (!ok) { url.focus(); url.select(); url.setSelectionRange(0, link.length); try { ok = document.execCommand('copy'); } catch (_) {} }
    msg.textContent = t(ok ? 'copied' : 'manual');
  }
  send.addEventListener('click', async () => {
    sync();
    try { await navigator.share({ url: url.value }); msg.textContent = ''; } // the address only
    catch (err) { if (err && err.name === 'AbortError') msg.textContent = t('cancel'); else await copyLink(); }
  });
  copy.addEventListener('click', copyLink);
  area.addEventListener('input', () => { countUp(); sync(); });
  // Opened from someone's share link: whoever passes it on is that link's recipient, never its sender.
  const here = new URLSearchParams(location.search);
  const linkTo = (here.get('to') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
  const linkFrom = (here.get('from') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
  const ownName = () => { try { return localStorage.getItem('xtree.from') || ''; } catch (_) { return ''; } };
  let nameFixed = false;
  $('share').addEventListener('click', () => {
    if (nameFixed || !(here.has('to') || here.has('from'))) return;
    nameFixed = true;
    if (!ownName() && (from.value === linkFrom || !from.value)) from.value = linkTo;
  });
  $('share').addEventListener('click', () => { render(); setTimeout(() => { sync(); msg.textContent = ''; }, 0); });
  [to, from].forEach((f) => f && f.addEventListener('input', () => setTimeout(sync, 0)));
  new MutationObserver(() => { if (body && !theirs) stockText = body.textContent; render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
