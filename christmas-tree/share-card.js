/* Chinese tree only: share a link that WeChat shows as a named card.
   The shared address is tree.xylabai.com/s, whose page title reads 送<name>一个圣诞🎄祝福
   and which then opens this tree with both names. A link pasted into WeChat stays a plain
   link; one sent through the phone's share sheet, or forwarded from WeChat's ⋯ menu, is a card. */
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
  const mode = inWeChat ? 'wechat' : canShare ? 'share' : 'copy';
  const T = {
    zh: {
      head: '把圣诞树发给朋友', send: '发给朋友', forward: '打开转发页', copy: '复制链接',
      share: '点「发给朋友」，在分享菜单里选微信，对方收到的是写着名字的卡片。复制链接再粘贴到微信，只会显示一行网址。',
      wechat: '点「打开转发页」，在新页面点右上角「⋯」，选「转发给朋友」，对方收到的是写着名字的卡片。',
      copyTip: '复制的链接粘贴到微信只会显示一行网址。想发卡片，请用手机打开这个页面，再点「分享」。',
      copied: '链接已复制。', manual: '没能自动复制，请长按链接选「复制」。', cancel: '未发送。',
      msg: '祝福语（可不填，不填就用默认的）',
    },
    en: {
      head: 'Send the tree to a friend', send: 'Send', forward: 'Open forward page', copy: 'Copy link',
      share: 'Tap Send and pick WeChat in the share menu so your friend gets a card with their name. A copied link pasted into WeChat shows as a plain link.',
      wechat: 'Tap Open forward page, then tap ⋯ at the top right there and choose Send to Chat, so your friend gets a card with their name.',
      copyTip: 'A copied link pasted into WeChat shows as a plain link. To send a card, open this page on your phone and tap Share.',
      copied: 'Link copied.', manual: 'Could not copy automatically. Press and hold the link to copy it.', cancel: 'Not sent.',
      msg: 'Your blessing (optional; leave it empty to keep the default)',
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
  css.textContent = '#shareSheet .share-tip{margin:8px 0 0;color:var(--ink)}#shareSheet .share-msg{margin:4px 0 0;min-height:1.2em}#shareSheet.send-first .send-row{margin:6px 0 8px}#shareSheet.send-first .send-row button{width:100%;justify-content:center;font-size:15px;padding:9px 14px}#shareSheet.send-first #copyUrl{background:none;color:var(--ink);border-color:var(--line)}#shareSheet .share-msgbox{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted);margin:4px 0 6px}#shareSheet .share-msgbox textarea{font:inherit;font-size:16px;line-height:1.5;padding:6px 8px;border-radius:2px;border:1px solid var(--line);background:#fffaf3;color:var(--ink);resize:vertical;min-height:4.6em}#shareSheet .share-count{align-self:flex-end;font-size:11px}';
  document.head.append(css);
  const MSG_MAX = 120;
  const chars = (v) => Array.from(v || '');
  const cleanMsg = (v) => {
    const t = String(v || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
      .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return chars(t).slice(0, MSG_MAX).join('').trim();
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
  area.addEventListener('input', () => { countUp(); sync(); });
  const row = send.closest('.row');
  if (mode !== 'copy' && row) { row.classList.add('send-row'); box.before(row); sheet.classList.add('send-first'); }
  box.after(tip, msg);

  const cardLink = (extra) => {
    let colour = '';
    try { colour = new URL(location.href).hash.slice(1); } catch (_) {}
    const u = new URL(CARD);
    const a = (to.value || '').trim().slice(0, 20), b = (from.value || '').trim().slice(0, 20);
    if (a) u.searchParams.set('to', a);
    if (b) u.searchParams.set('from', b);
    const m = cleanMsg(area.value);
    if (m) u.searchParams.set('msg', m);
    if (/^[A-Za-z]{1,24}$/.test(colour)) u.searchParams.set('c', colour);
    if (extra) u.searchParams.set('hold', '1');
    return u.href;
  };
  const head = sheet.querySelector('h3'); if (head) head.removeAttribute('data-i18n');
  const render = () => {
    if (head) head.textContent = t('head');
    cap.textContent = t('msg');
    area.placeholder = defaultLetter();
    countUp();
    send.textContent = t(mode === 'wechat' ? 'forward' : 'send');
    copy.textContent = t('copy');
    tip.textContent = t(mode === 'copy' ? 'copyTip' : mode);
    send.hidden = mode === 'copy';
  };
  const sync = () => { url.value = cardLink(); };
  // The friend's side: show the sender's own blessing, if the link carries one.
  let theirs = '';
  try { theirs = cleanMsg(new URL(location.href).searchParams.get('msg')); } catch (_) {}
  let stockText = body ? body.textContent : '';
  const defaultLetter = () => stockText;
  if (body && theirs) { body.removeAttribute('data-i18n'); body.textContent = theirs; }
  const refresh = () => { render(); setTimeout(() => { sync(); msg.textContent = ''; }, 0); };

  async function doCopy() {
    sync(); const link = url.value; let ok = false;
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(link); ok = true; } } catch (_) {}
    if (!ok) { url.focus(); url.select(); url.setSelectionRange(0, link.length); try { ok = document.execCommand('copy'); } catch (_) {} }
    msg.textContent = t(ok ? 'copied' : 'manual');
  }
  send.addEventListener('click', async () => {
    sync();
    if (mode === 'wechat') { location.href = cardLink(true); return; }
    try { await navigator.share({ url: url.value }); msg.textContent = ''; }
    catch (err) { if (err && err.name === 'AbortError') msg.textContent = t('cancel'); else await doCopy(); }
  });
  copy.addEventListener('click', doCopy);
  $('share').addEventListener('click', refresh);
  [to, from].forEach((f) => f && f.addEventListener('input', () => setTimeout(sync, 0)));
  new MutationObserver(() => { if (body && !theirs) stockText = body.textContent; render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
