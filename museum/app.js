{
const $ = id => document.getElementById(id);
const G = window.GUIDE;                         // content lives in guide.js
const home = $('home'), view = $('view'), au = $('au');
const zhTimes={"canoe": "1:16", "thunderbird": "1:14", "renoir": "1:02", "zu": "1:14", "moments": "1:02", "maitreya": "1:19", "galleria": "1:09", "moore": "1:03", "djed": "1:04", "gordo": "1:13", "parasaur": "1:10", "desert": "0:58"};
const speed=document.getElementById('speed');
const rates={zh:1,en:1};
speed.onchange=()=>{if(now){rates[now.l]=Number(speed.value);au.playbackRate=rates[now.l]}};
const quick = Object.create(null);
const store = {};                               // path -> blob: URL, so sound and pictures survive a lost signal
const url = p => store[p] || p;
const clip = (m, s, l) => `audio/${m.id}-${s.id}-${l==="zh"?"zh-soft":l}.mp3`;
let now = null;                                 // what the player holds: {m, s, l}
let scrollBack = 0;

/* ---------- keep one museum's files in memory ---------- */
const jobs = {};
function keep(m) {
  if (jobs[m.id]) return showKept(m);
  const list = [m.hero,`img/${m.id}-promenade.webp`, ...m.stops.map(s=>backdrop(m,s)), ...m.stops.map(s=>originalPath(m,s)).filter(Boolean), ...m.stops.flatMap(s => [clip(m, s, 'zh'), clip(m, s, 'en')])];
  const job = jobs[m.id] = {list: [...new Set(list)], done: 0, failed: false, running: false};
  run(m, job);
}
async function run(m, job) {
  if (job.running) return;
  job.running = true; job.failed = false; showKept(m);
  for (const p of job.list) {
    if (store[p]) continue;
    try {
      const r = await fetch(p);
      if (!r.ok) throw new Error(r.status);
      store[p] = URL.createObjectURL(await r.blob());
      job.done++; showKept(m);
    } catch { job.failed = true; break; }
  }
  job.running = false; showKept(m);
}
function showKept(m) {
  const el = $('kept'), job = jobs[m.id];
  if (!el || !job || el.dataset.id !== m.id) return;
  const all = job.list.length;
  el.querySelector('p').textContent = job.done === all
    ? '语音和图片都存好了。这个页面别关，馆里没信号也能听。'
    : job.failed ? `存到 ${job.done}/${all} 断了，没存到的需要网络。`
    : `正在存语音和图片，${job.done}/${all}。存完以后，馆里没信号也能听。`;
  el.querySelector('button').hidden = !(job.failed && job.done < all);
}
addEventListener('online', () => { for (const m of G) if (jobs[m.id]?.failed) run(m, jobs[m.id]); });

const picker=$('museumPicker');
for(const m of G)picker.add(new Option(m.code+'　'+m.zh,m.id));
picker.onchange=()=>{if(picker.value)location.hash=picker.value;picker.value=''};
const backdrop=(m,s)=>s?.background||(!s&&m.background)||'img/'+m.id+'-'+(s?.id||'promenade')+'.webp';

/* ---------- figures: each one helps you look, none copies the work ---------- */
const FIG = {
  height: () => `<svg viewBox="0 0 400 250" role="img" aria-label="雕像高 2.74 米，旁边是 1.7 米的人">
    <path d="M10 225H390" stroke="var(--line)" stroke-width="3"/>
    <path d="M110 225V45a28 28 0 0 1 56 0V225Z" fill="var(--wood,var(--acc))"/><path d="M250 225V111a22 22 0 0 1 44 0V225Z" fill="var(--acc)"/>
    <path d="M60 17H345" stroke="var(--soft)" stroke-dasharray="4 5"/><path d="M200 89H345" stroke="var(--soft)" stroke-dasharray="4 5"/>
    <text x="138" y="244" text-anchor="middle">雕像 2.74 米</text><text x="272" y="244" text-anchor="middle">1.7 米的人</text></svg>`,
  size: () => `<svg viewBox="0 0 400 270" role="img" aria-label="画的实际尺寸和 A4 纸对比">
    <rect x="51" y="18" width="297" height="210" fill="var(--bg)" stroke="var(--soft)" stroke-dasharray="5 5"/>
    <rect x="73" y="36" width="253" height="173" fill="var(--wood,var(--acc))"/>
    <text x="200" y="118" text-anchor="middle" style="fill:#fff;font-size:17px;font-weight:700">画，25.3 × 17.3 厘米</text>
    <text x="200" y="254" text-anchor="middle">外框是一张 A4 纸</text></svg>`,
  panels: () => { const c = ['#e9c23f', '#dda83c', '#cc8a36', '#b46a34', '#b0632f', '#a85a2b'];
    return `<svg viewBox="0 0 400 150" role="img" aria-label="六块画板的底色从黄变到铜色">${c.map((f, i) => `<rect x="${8 + i * 65}" y="18" width="59" height="72" fill="${f}"/><text x="${37.5 + i * 65}" y="112" text-anchor="middle">${i + 1}</text>`).join('')}<text x="200" y="140" text-anchor="middle">底色从黄走到铜，颜色为示意</text></svg>`; },
  orbit: () => `<svg viewBox="0 0 400 270" role="img" aria-label="绕着雕塑走一圈">
    <ellipse cx="200" cy="122" rx="150" ry="92" fill="none" stroke="var(--acc)" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
    ${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4 - .4; return `<circle cx="${200 + 150 * Math.cos(a)}" cy="${122 + 92 * Math.sin(a)}" r="${i ? 8 : 13}" fill="${i ? 'var(--acc)' : 'var(--wood,var(--ink))'}"/>`; }).join('')}
    <path d="M150 150c-10-46 22-72 52-66 34 6 60 26 50 62-8 26-90 34-102 4Z" fill="var(--bg)" stroke="var(--soft)" stroke-width="2"/><ellipse cx="204" cy="126" rx="19" ry="15" fill="var(--field)" stroke="var(--soft)" stroke-width="2"/>
    <text x="200" y="256" text-anchor="middle">绕一圈，至少停八次</text></svg>`,
  crest: () => `<svg viewBox="0 0 400 250" role="img" aria-label="副栉龙头冠里的空气路线：从鼻孔到冠顶再折回">
    <path d="M28 176c18-28 44-40 78-52 40-14 66-28 108-54 44-28 92-50 126-48 22 2 24 18 4 28-40 18-78 44-108 74-14 14-14 34-22 50-10 20-34 24-58 20-36-6-76 6-104 6-20 0-32-10-24-24Z" fill="var(--soft)" opacity=".38"/>
    <circle cx="176" cy="142" r="13" fill="var(--bg)"/>
    <path d="M52 166C120 126 210 100 330 38c14-6 14 6 2 13C250 92 214 116 196 172" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>
    <path d="M190 160l5 20 12-16Z" fill="var(--acc)"/>
    <text x="26" y="152">鼻孔</text><text x="392" y="118" text-anchor="end">冠顶，气在这里折回</text><text x="200" y="238" text-anchor="middle">点线是空气走的路，示意图</text></svg>`,
  gem: () => `<svg viewBox="0 0 400 260" role="img" aria-label="白光穿过宝石后散成彩虹色">
    <path d="M10 62L150 106" stroke="#fff" stroke-width="7"/>
    <path d="M150 62h104l40 46-92 104-92-104Z" fill="#8f979f"/><path d="M150 62h104l-22 46h-60Z" fill="#eef2f5"/><path d="M110 108l40-46 22 46ZM294 108l-40-46-22 46Z" fill="#c4ccd3"/><path d="M172 108h60l-30 104Z" fill="#d9dfe4"/><path d="M110 108h62l30 104Z" fill="#a8b1b9"/>
    ${['#ff5b45', '#ff9a3d', '#ffd84a', '#69c98a', '#4fa9e8', '#8d7be0'].map((c, i) => `<path d="M${246 + i * 2} ${150 + i * 3}L392 ${132 + i * 20}" stroke="${c}" stroke-width="7"/>`).join('')}
    <text x="14" y="50">白光</text><text x="200" y="246" text-anchor="middle">挪半步，跳出来的颜色就不一样</text></svg>`
};

/* ---------- museum page ---------- */
const route = m => quick[m.id] ? m.stops.filter(s => m.quick.includes(s.id)) : m.stops;
// Coordinates are anchored to the painted terraces in a 360 × 480 viewBox.
const atlas = {
 rom:{
  tags:{zu:[78,425,'祖大寿墓'],maitreya:[251,425,'弥勒佛会图'],gordo:[274,285,'巴洛龙'],parasaur:[161,285,'副栉龙'],desert:[52,285,'沙漠之光'],djed:[191,151,'埃及彩棺']},
  levels:[39,192,319],
  all:'M78 425 Q160 444 251 425 C370 423 349 341 321 319 Q279 285 274 285 L161 285 L52 285 C-35 263 39 189 54 161 Q112 143 191 151',
  quick:'M251 425 C370 423 349 341 321 319 Q279 285 274 285 C217 313 85 301 43 283 C-26 248 39 189 54 161 Q112 143 191 151'
 },
 ago:{
  tags:{moments:[228,442,'被克制的瞬间'],canoe:[293,295,'独木舟'],thunderbird:[177,295,'人变雷鸟'],renoir:[65,295,'塞纳河'],galleria:[236,163,'意大利长廊'],moore:[67,171,'摩尔雕塑']},
  levels:[44,193,346],
  all:'M228 442 C328 410 352 362 307 332 Q276 315 293 295 L177 295 L65 295 C53 275 20 257 12 237 C-12 148 200 217 236 163 Q155 160 67 171',
  quick:'M228 442 C288 385 172 363 177 295 C340 319 351 258 327 218 Q293 151 236 163'
 }
};
function plan(m){
 if(!atlas[m.id])return '';
 const spec=atlas[m.id], trail=spec[quick[m.id]?'quick':'all'], stops=route(m);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const points=stops.map((s,i)=>{
  const [x,y,name]=spec.tags[s.id];
  return `<a class="stop" href="#${m.id}-${s.id}" aria-label="第${i+1}站，${s.zh}，${s.room}，打开讲解" style="left:${x/3.6}%;top:${y/4.8}%"><span class="tag"><b>${i+1}</b>${name}</span></a>`;
 }).join('');
 const floors=m.levels.map(([,name],i)=>`<span class="floor" style="top:${spec.levels[i]/4.8}%">${name}</span>`).join('');
 const sparks=Array.from({length:18},(_,i)=>`<i style="left:${(i*37+7)%96}%;top:${(i*61+11)%95}%;animation-delay:-${i*.71}s"></i>`).join('');
 return `<div class="atlas" role="group" aria-label="${m.zh}，从下往上共${stops.length}站">
  <img src="${url(backdrop(m))}" alt="" fetchpriority="high">
  <div class="sunbeam"></div><div class="dust" aria-hidden="true">${sparks}</div>
  <svg class="track" aria-hidden="true" viewBox="0 0 360 480" fill="none" stroke-linecap="round">
   <path d="${trail}" stroke="#392614" stroke-width="5" opacity=".41"/>
   <path d="${trail}" stroke="#fff5c6" stroke-width="2.8" stroke-dasharray="3 5"/>
   ${reduced?'':`<g><circle r="9" fill="#ffdf81" opacity=".48"/><circle r="4" fill="#fffce2" stroke="#bd641f" stroke-width="1.5"/><animateMotion dur="${stops.length===3?7:10}s" repeatCount="indefinite" path="${trail}"/></g>`}
  </svg>${floors}${points}</div>`;
}
const wk = '日一二三四五六';
const dayName = d => { const [y, mo, da] = d.split('-').map(Number); return `${mo}月${da}日 周${wk[new Date(y, mo - 1, da).getDay()]}`; };
function toronto() {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date()).map(a => [a.type, a.value]));
    return {d: `${p.year}-${p.month}-${p.day}`, t: `${p.hour}:${p.minute}`};
  } catch { return {d: '', t: ''}; }
}
function hours(m) {
  const n = toronto(), day = m.hours.find(h => h[0] === n.d && n.t < h[2]) || m.hours.find(h => h[0] > n.d);
  if (!day) return `<p>假期时间表已经过期，请以官网为准。</p>`;
  const today = day[0] === n.d;
  return `<p>${today ? '今天' : dayName(day[0])}开放</p><p class="now">${day[1]} – ${day[2]}</p>
   <ul class="days">${m.hours.map(h => `<li${h === day ? ' class="on"' : ''}><span>${dayName(h[0])}</span><span>${h[1]}–${h[2]}</span></li>`).join('')}</ul>`;
}
function museumIndex(m){
 const links=m.stops.map((s,i)=>`<a href="#${m.id}-${s.id}" title="${s.zh}"><i>0${i+1}</i>${atlas[m.id]?.tags[s.id]?.[2]||s.zh}</a>`);
 view.innerHTML=`<article class="museumPage">
 <div class="galleryEdge" aria-hidden="true"></div>
 <div class="columns">
 <div class="museumTitle"><h1>${m.zh}</h1><p lang="en">${m.en}</p>
 <a class="walkTo" href="#${m.id}-map">漫游地图 <span>⟶</span></a></div>
 <nav><h2>展品导览</h2>${links.slice(0,3).join('')}</nav>
 <nav><h2 aria-hidden="true">　</h2>${links.slice(3).join('')}</nav>
 <nav class="visit"><h2>参观信息</h2><button data-info="times">开放时间</button><button data-info="place">到达方式</button><button data-info="tips">入馆须知</button></nav>
 </div>
 <div class="imprint"><span>${m.city||'Toronto, Canada'}</span><span>${m.addr}</span></div>
 <dialog id="visitInfo" aria-labelledby="subject"><form method="dialog"><button aria-label="关闭">×</button></form><h2 id="subject"></h2><div id="infoBody"></div></dialog>
 </article>`;
 const info={
 times:hours(m)+'<p class="small">'+m.hoursNote+'</p>',
 place:`<p lang="en">${m.addr}</p><p>${m.addrNote}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.en+' '+m.addr)}" target="_blank" rel="noopener">打开地图 ↗</a>`,
 tips:`<ul>${m.warn.map(w=>'<li>'+w+'</li>').join('')}</ul><dl>${m.tips.map(t=>'<dt>'+t[0]+'</dt><dd>'+t[1]+'</dd>').join('')}</dl><p class="small">个人制作的非官方导览，讲解为原创，语音为电脑合成。展品位置以现场为准。</p>`};
 view.querySelectorAll('[data-info]').forEach(btn=>btn.onclick=()=>{
 $('subject').textContent=btn.textContent;
 $('infoBody').innerHTML=info[btn.dataset.info];
 $('visitInfo').showModal();$('visitInfo').scrollTop=0;
 });
 $('visitInfo').onclick=e=>{if(e.target===$('visitInfo')&&!e.target.matches(':hover'))$('visitInfo').close()};
 keep(m);
}

function museum(m) {
  if(location.hash!=='#'+m.id+'-map')return museumIndex(m);
  view.innerHTML=`<section class="wrap tour"><div class="mapHead"><h2>漫游地图</h2><small>${m.code}　/　WALK</small></div>
   <div class="pick"><button type="button" id="p-all">全程 · ${m.stops.length} 站 约90分钟</button><button type="button" id="p-quick">精选 · ${m.quick.length} 站 约40分钟</button></div>
   <div class="spread"><div class="sheet">
   <div id="plan"></div>
   <p class="caption" id="hint" aria-live="polite"></p>
   <p class="small">插画示意，按编号从下往上逛。馆内请以现场指引为准。</p>
   <div id="kept" data-id="${m.id}" class="small" role="status"><p></p><button type="button" hidden style="min-height:44px;border:1px solid;background:none;padding:0 16px;margin:6px 0">接着存</button></div>
   </div><ol class="steps" id="steps"></ol></div></section>
`;
  const draw = () => {
    $('p-all').setAttribute('aria-pressed', !quick[m.id]); $('p-quick').setAttribute('aria-pressed', quick[m.id]);
    $('plan').innerHTML = plan(m);
    $('hint').textContent = '点站名听讲解　·　起点 ' + route(m)[0].room;
    $('steps').innerHTML = route(m).map((s, i) => `<li class="step"><span class="num">${i + 1}</span><p class="way">${quick[m.id] ? s.room : s.go}</p><a href="#${m.id}-${s.id}"><h3>${s.zh}</h3><span lang="en">${s.en}</span></a><p class="small">${quick[m.id] ? s.look.zh : s.room}</p></li>`).join('');
  };
  $('p-all').onclick = () => { quick[m.id] = false; draw(); };
  $('p-quick').onclick = () => { quick[m.id] = true; draw(); };
  $('kept').querySelector('button').onclick = () => run(m, jobs[m.id]);
  draw(); keep(m);
}

/* ---------- one work ---------- */
const originals={
 'ago-moments':['艺术家 Thomas J Price 与雕塑同框，2025 年 7 月 30 日','Leah Maghanoy © AGO','https://readfoyer.com/article/thomas-j-prices-moments-contained-ago','身高对比','雕塑比 1.70 米的人高 1.04 米'],
 'ago-canoe':['Tom Thomson · The Canoe · AGO L69.48','Tom Thomson Catalogue Raisonné','https://www.tomthomsoncatalogue.org/catalogue/entry.php?id=120','尺寸对比','虚线为横放的 A4 纸'],
 'ago-thunderbird':['Norval Morrisseau 的六联画与参观者','Albinger · 展厅实拍','https://albinger.files.wordpress.com/2014/06/morrisseau-the-six-panels-of-man-changing-into-thunderbird.jpg?w=1400','六块画板','从左到右，底色逐渐变深'],
 'ago-moore':['亨利·摩尔雕塑中心 · 展厅历史照片','AGO 档案 A-01359','https://ago.ca/agoinsider/henry-moore-sculpture-centre-re-opening-summer-2016','观赏路线','绕雕塑走一圈，留意空隙的变化'],
 'rom-parasaur':['副栉龙化石与向后延伸的头冠','Royal Ontario Museum','https://www.rom.on.ca/whats-on/galleries/james-and-louise-temerty-galleries-age-dinosaurs','头冠结构','虚线表示气流折返的路径'],
 'rom-desert':['展柜中的白铅矿「沙漠之光」','Royal Ontario Museum','https://www.rom.on.ca/learn/resource-hub/romkids-artventures-gemstones-light-desert','色散示意','白光经过宝石，分成不同颜色']
};
function originalPath(m,s){
 const key=m.id+'-'+s.id;
 return s.img||(originals[key]?'img/'+key+'-photo.webp':null);
}
function photoViewer(m,s,figure,inspect,zoom){
 const pair=originals[m.id+'-'+s.id],path=originalPath(m,s);
 const painting=['canoe','renoir'].includes(s.id);
 const label=painting?'原作':'实拍';
 inspect.textContent=path?'查看'+label+' ↗':'查看示意图 ↗';
 inspect.setAttribute('aria-haspopup','dialog');
 zoom.setAttribute('aria-label',s.zh+' · '+label);
 zoom.innerHTML='<form method="dialog"><button aria-label="关闭">×</button></form>';
 const panels=document.createElement('div');
 panels.className='photoGrid';
 zoom.append(panels);
 if(path){
   const left=document.createElement('div');
   left.className='photoLeft';
   left.innerHTML=`<h3>${painting?'原作图':'现场实拍'}</h3><button class="enlarge" aria-label="放大图片"><img alt=""><span aria-hidden="true">⤢</span></button><p></p>`;
   const img=left.querySelector('img'),enlarge=left.querySelector('button');
   img.alt=s.alt||pair[0];
   left.querySelector('p').textContent=pair?pair[0]:s.credit;
   if(pair){
     const credit=document.createElement('a');
     credit.href=pair[2];credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent=pair[1]+' ↗';
     left.append(credit);
   }
   panels.append(left);
   const expand=on=>{
     zoom.classList.toggle('expanded',on);
     enlarge.setAttribute('aria-label',on?'还原图片':'放大图片');
     enlarge.querySelector('span').textContent=on?'↙':'⤢';
   };
   enlarge.onclick=()=>expand(!zoom.classList.contains('expanded'));
   zoom.onclose=()=>expand(false);
   inspect.onclick=()=>{img.src=url(path);zoom.showModal();zoom.scrollTop=0};
 }else inspect.onclick=()=>zoom.showModal();
 if(pair||!path){
   panels.classList.toggle('paired',!!pair);
   const right=document.createElement('div');
   right.className='photoRight';
   right.innerHTML='<h3>'+(pair?pair[3]:'示意图')+'</h3>';
   const diagram=document.createElement('div');diagram.className='diagram';
   if(s.fig==='height'){
     diagram.innerHTML='<div class="scale"><div><b>2.74 m</b><i></i>雕塑</div><div><b>1.70 m</b><i></i>参观者</div></div>';
   }else if(s.fig==='size'){
     diagram.innerHTML='<div class="sheetSize"><div>25.3 × 17.3 cm</div></div>';
   }else{
     const svg=figure.querySelector('svg');
     svg.querySelectorAll('text').forEach(t=>{if(+t.getAttribute('y')>svg.viewBox.baseVal.height-20)t.remove()});
     diagram.append(svg);
   }
   right.append(diagram);
   if(pair){const note=document.createElement('p');note.textContent=pair[4];right.append(note)}
   panels.append(right);
 }
 zoom.onclick=e=>{if(e.target===zoom&&!zoom.matches(':hover'))zoom.close()};
}

function work(m, s) {
  const r = route(m).includes(s) ? route(m) : m.stops, i = r.indexOf(s), a = r[i - 1], b = r[i + 1];
  view.innerHTML = `<article class="work"><figure class="pic">${s.img ? `<img src="${url(s.img)}" alt="${s.alt}">` : FIG[s.fig]()}</figure>
  <div class="wrap">${s.credit ? `<p class="small cred">${s.credit}</p>` : ''}
   <h1>${s.zh}</h1><p class="sub" lang="en">${s.en}</p>
   <p class="room">${s.room}<br><span lang="en">${s.roomEn}</span></p>
   <p class="meta">${s.by}<br>${s.meta}</p>
   <div class="look"><b>${s.look.zh}</b><span lang="en">${s.look.en}</span></div>
   <div class="hear"><button type="button" id="h-zh">听中文<small>${zhTimes[s.id]||s.sec.zh}</small></button><button type="button" id="h-en" lang="en">Listen in English<small>${s.sec.en}</small></button></div>
   <p id="err" class="note" role="alert" hidden></p>
   <div class="duo">${s.text.map(p => `<div><p>${p.zh}</p><p lang="en">${p.en}</p></div>`).join('')}</div>
   ${s.check ? `<p class="note">${s.check}</p>` : ''}
   <nav class="turn" aria-label="前后展品">${a ? `<a href="#${m.id}-${a.id}"><small>上一件</small>${a.zh}</a>` : ''}${b ? `<a class="r" href="#${m.id}-${b.id}"><small>下一件</small>${b.zh}</a>` : `<a class="r" href="#${m.id}"><small>看完了</small>回到路线</a>`}</nav>
   ${b ? `<p class="small" style="margin-top:10px">去下一件：${r === m.stops ? b.go : b.room}</p>` : ''}
  </div></article>`;
  for (const l of ['zh', 'en']) $('h-' + l).onclick = () => {
    if (now && now.s === s && now.l === l) toggle(); else start(m, s, l);
  };
  {
    const article=view.querySelector('.work'), text=article.querySelector('.wrap');
    const figure=article.querySelector('figure'),credit=text.querySelector('.cred');
    if(credit)figure.append(credit);
    const zoom=document.createElement('dialog');
    zoom.id='artDialog';
    const inspect=document.createElement('button');
    inspect.className='inspect';
    photoViewer(m,s,figure,inspect,zoom);
    const tabs=document.createElement('div');tabs.className='languages';
    tabs.innerHTML=`<button data-lang="zh">中文</button><button data-lang="en">English</button><a href="#${m.id}-map">漫游地图 ↗</a>`;
    text.insertBefore(tabs,text.querySelector('.hear'));
    function read(lang){
      article.dataset.lang=lang;
      tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
    }
    tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{read(b.dataset.lang);if(now?.s===s&&now.l!==b.dataset.lang&&!au.paused)start(m,s,b.dataset.lang)});
    read(now?.m===m?now.l:'zh');
    const group=(cls,...nodes)=>{
      const box=document.createElement('div');box.className=cls;
      box.append(...nodes.map(n=>typeof n==='string'?text.querySelector(n):n));return box
    };
    const more=document.createElement('details');
    more.innerHTML='<summary>阅读讲解</summary>';
    more.append(text.querySelector('.duo'));
    if(text.querySelector('.note:not(#err)'))more.append(text.querySelector('.note:not(#err)'));
    const top=group('pieceTop',group('pieceName','h1','.sub','.look'),group('pieceFacts','.room','.meta'),group('piecePlay',tabs,'.hear','#err'));
    const edge=document.createElement('div');edge.className='galleryEdge';
    const caption=document.createElement('span');caption.textContent='展品意象 · AI 插画';
    const stage=group('artStage',edge,caption,inspect,zoom);
    const turn=text.querySelector('.turn');
    article.replaceChildren(top,more,stage,turn,...text.children);
    more.addEventListener('toggle',()=>{if(more.open)more.scrollIntoView({block:'start'})});
  }
  keep(m); paint();
}

/* ---------- player ---------- */
const mmss = t => { t = Math.max(0, Math.round(t || 0)); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; };
function start(m, s, l) {
  now = {m, s, l};
  au.src = url(clip(m, s, l));
  speed.value=String(rates[l]);au.defaultPlaybackRate=rates[l];au.playbackRate=rates[l];
  $('player').hidden = false; document.body.classList.add('playing');
  $('ptitle').textContent = l === 'zh' ? s.zh : s.en;
  $('seek').value = 0; $('time').textContent = '0:00';
  if ($('err')) $('err').hidden = true;
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({title: l === 'zh' ? s.zh : s.en, artist: m.code});
  go();
}
function go() { au.play().catch(e => { if (e.name !== 'AbortError') fail(); }); }
function fail() {
  paint();
  if (!$('err')) return;
  $('err').textContent = '这段语音没放出来，可能是没信号。先看下面的文字，有网以后再点一次。';
  $('err').hidden = false;
}
function toggle() { au.paused ? go() : au.pause(); }
function paint() {
  const run = !au.paused && !au.ended;
  $('play').textContent = run ? '暂停' : '播放';
  for (const l of ['zh', 'en']) $('h-' + l)?.classList.toggle('on', !!(run && now && location.hash === `#${now.m.id}-${now.s.id}` && now.l === l));
}
let drag = false;
$('play').onclick = toggle;
$('back10').onclick = () => { au.currentTime = Math.max(0, au.currentTime - 10); };
$('seek').addEventListener('input', () => { drag = true; if (au.duration) $('time').textContent = mmss($('seek').value / 1000 * au.duration); });
$('seek').addEventListener('change', () => { if (au.duration) au.currentTime = $('seek').value / 1000 * au.duration; drag = false; });
for (const e of ['play', 'pause', 'ended']) au.addEventListener(e, paint);
au.addEventListener('timeupdate', () => { if (!drag && au.duration) { $('seek').value = au.currentTime / au.duration * 1000; $('time').textContent = `${mmss(au.currentTime)} / ${mmss(au.duration)}`; } });

/* ---------- views ---------- */
let last = '',fromMap=false;
function show() {
  const [id, ...rest] = location.hash.slice(1).split('-'), m = G.find(x => x.id === id), s = m?.stops.find(x => x.id === rest.join('-'));
  const key = m ? (s ? 'work' : 'museum') : 'home';
  if(key==='work' && last!=='work'){fromMap=document.body.dataset.page==='map';scrollBack=last==='museum'?scrollY:0}
  document.body.dataset.page=m?(s?'piece':rest[0]==='map'?'map':'index'):'';
  if(m){
    document.body.style.setProperty('--vista','url("'+url(backdrop(m,s))+'")');
    const y=s?({maitreya:32,moments:32,desert:44,parasaur:34,djed:30,thunderbird:40}[s.id]||51):(m.id==='ago'?13:51);
    document.body.style.setProperty('--gallery-y',y+'%');
  }
  document.body.dataset.m = m ? m.id : 'home';
  home.hidden = !!m; view.hidden = !m; $('bar').hidden = !m;
  if (m) { $('where').textContent = s ? `${m.code}，第 ${(route(m).includes(s)?route(m):m.stops).indexOf(s) + 1} 件` : m.code; s ? work(m, s) : museum(m); }
  scrollTo(0, last === 'work' && key === 'museum' ? scrollBack : 0);
  last = key; paint();
}
$('back').onclick=()=>{
 const [id,part]=location.hash.slice(1).split('-');
 location.hash=!part?'':part==='map'?id:fromMap?id+'-map':id;
};
addEventListener('hashchange', show);
show();
}
