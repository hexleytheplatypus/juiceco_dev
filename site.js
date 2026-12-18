(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {games,assets,captures,directory,hardware,thumbs,artSizes,native}=globalThis.ConsolesData;
for(const key of ['all','vb']) captures[key].poster=native.variants[key].tv.play;
const root=document.documentElement, keys=directory.map(item=>item.id);
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
// App Store locale codes serve as stable shareable URL values. HTML uses BCP 47.
const languages={
 'en-US':'English (United States)','en-GB':'English (United Kingdom)','en-AU':'English (Australia)',
 'de-DE':'Deutsch (Deutschland)','es-ES':'Español (España)','es-MX':'Español (México)',
 'fr-FR':'Français (France)','fr-CA':'Français (Canada)',it:'Italiano (Italia)',
 'pt-BR':'Português (Brasil)','pt-PT':'Português (Portugal)',ja:'日本語',ko:'한국어'
};
const languageCodes=Object.keys(languages),languageSelect=$('#language');
for(const code of languageCodes){
 const option=new Option(languages[code],code);
 option.lang=code;
 languageSelect.add(option);
}
function matchLocale(value){
 const tag=String(value||'').replaceAll('_','-').toLowerCase();
 const exact=languageCodes.find(code=>code.toLowerCase()===tag);
 if(exact)return exact;
 const [base,region]=tag.split('-');
 if(base==='es'&&region&&region!=='es')return 'es-MX';
 if(base==='pt'&&region&&region!=='br')return 'pt-PT';
 if(base==='en'&&['ie','nz'].includes(region))return region==='nz'?'en-AU':'en-GB';
 return languageCodes.find(code=>code.split('-')[0]===base);
}
function preferredLocale(){
 const explicit=matchLocale(new URL(location.href).searchParams.get('lang'));
 if(explicit)return explicit;
 if(languageCodes.includes(root.dataset.locale))return root.dataset.locale;
 try{
  const saved=localStorage.getItem('consoles.language');
  if(languageCodes.includes(saved))return saved;
 }catch{}
 return [...navigator.languages,navigator.language].map(matchLocale).find(Boolean)||'en-US';
}
function mergeCopy(base,override){
 if(!override)return base;
 const updated={...base};
 for(const [key,value] of Object.entries(override)){
  updated[key]=typeof value==='object'&&!Array.isArray(value)?mergeCopy(base[key],value):value;
 }
 return updated;
}
const format=(template,values)=>template.replace(/\{(\w+)\}/g,(_,key)=>values[key]);
const editions={};
// Keep the marks on the hardware intact. Search also accepts familiar local names.
const languageNames={
 nes:'ファミコン ファミリーコンピュータ 패미컴',fds:'ファミコンディスクシステム 디스크 시스템',
 snes:'スーパーファミコン スーファミ 슈퍼패미컴',n64:'ニンテンドー64 닌텐도64',gc:'ゲームキューブ 게임큐브',wii:'ウィー 위',
 vb:'バーチャルボーイ 버추얼 보이',gb:'ゲームボーイ 게임보이',gbc:'ゲームボーイカラー 게임보이 컬러',
 gba:'ゲームボーイアドバンス 게임보이 어드밴스',ds:'ニンテンドーDS 닌텐도 DS','3ds':'ニンテンドー3DS 닌텐도 3DS',
 pm:'ポケモンミニ 포켓몬 미니',sg1k:'セガ 세가',sms:'マスターシステム 마스터 시스템',
 gen:'メガドライブ 메가 드라이브',scd:'メガCD 메가 CD','32x':'スーパー32X 슈퍼 32X',
 sat:'セガサターン 세가 새턴',gg:'ゲームギア 게임 기어',dc:'ドリームキャスト 드림캐스트',
 ps1:'プレイステーション プレステ 플레이스테이션',ps2:'プレイステーション2 プレステ2 플레이스테이션 2',
 psp:'プレイステーションポータブル 플레이스테이션 포터블',lynx:'リンクス 링스',pce:'PCエンジン PC 엔진',
 pcecd:'PCエンジンCD PC 엔진 CD',ngp:'ネオジオポケット 네오지오 포켓',ngpc:'ネオジオポケットカラー 네오지오 포켓 컬러',
 ws:'ワンダースワン 원더스완',wsc:'ワンダースワンカラー 원더스완 컬러',cv:'コレコビジョン 콜레코비전',
 int:'インテレビジョン 인텔리비전',o2:'オデッセイ 오디세이',vec:'光速船 벡트렉스',sv:'スーパービジョン 슈퍼비전'
};
const special=['all','vb','dc','gb'];
const captions={all:'California Games · Lynx · Apple TV',gb:'Tetris · Game Boy',dc:'Crazy Taxi · Dreamcast',vb:'Red Alarm · Virtual Boy · Apple TV'};
const originalShots=native.variants.all;
function commonShot(unit,key,code){
 if(code==='en-US'&&originalShots[unit][key])return originalShots[unit][key];
 return 'assets/editions/i18n/'+code+'/'+unit+'-'+key+'.webp';
}
let locale,copy;
function localize(code){
 locale=code;
 const base=code.split('-')[0],variant=code==='en-AU'?'en-GB':code;
 copy=mergeCopy(ConsolesCopy[base],variant===base?null:ConsolesCopy[variant]);
 root.lang=regionCode(code);
 for(const node of $$('[data-site]'))node.textContent=ConsolesSections[code][node.dataset.site];
 for(const node of $$('[data-site-label]'))node.setAttribute('aria-label',ConsolesSections[code][node.dataset.siteLabel]);
 languageSelect.value=code;
 languageSelect.title=languages[code];
 text('#language-tag',code.toUpperCase());
 for(const el of $$('[data-copy]'))el.textContent=copy[el.dataset.copy];
 for(const el of $$('[data-label]'))el.setAttribute('aria-label',copy[el.dataset.label]);
 $('.logo').title=copy.backAll;
 $('.shuffle').title=copy.shuffle;
 filter.placeholder=copy.searchHint;
 const privacyPage=route(code,'privacy');
 $('[data-privacy]').href=privacyPage;
 $('[data-support]').href=privacyPage+'#support';
 const {storeURL,storeBadge,badgeAlt}=ConsolesSections[code];
 for(const link of $$('[data-store]'))link.href=storeURL;
 const badge=$('.store-badge img');
 badge.alt=badgeAlt;
 if(badge.getAttribute('src')!==storeBadge)badge.src=storeBadge;
 for(const b of $$('.makers button')){
  const maker=b.dataset.maker;
  b.textContent=maker==='All'?copy.every:maker==='Others'?copy.other:maker;
 }
 for(const entry of directory){
  const {id,brand,aliases}=entry;
  const item=copy[id]||copy.systems[id];
  const name=item.name||entry.name;
  const firstLine=item.first||entry.headline?.[0]||name+'.';
  const headline=[firstLine,item.second||entry.headline[1]];
  const maker=brand==='Others'?copy.other:brand;
  const index=[name,entry.name,brand,maker,id,aliases,languageNames[id]||''].map(fold).join(' ');
  editions[id]={...entry,...item,name,headline,index,caption:captions[id],
    q:item.q||format(copy.q,{system:name}),answer:item.answer||format(copy.answer,{system:name})};
 }
 for(const b of flavorButtons){
  const name=editions[b.dataset.pick].name;
  b.querySelector('b').textContent=name;b.setAttribute('aria-label',name);
 }
 // Only the common library has equivalent localized captures. The system galleries
 // keep their original game-specific recordings and artwork.
 native.variants.all=Object.fromEntries(Object.entries(originalShots).map(([unit,scenes])=>[
  unit,Object.fromEntries(Array.from(new Set([...Object.keys(scenes),'saves','collection']),key=>[
   key,key==='play'?scenes.play:commonShot(unit,key,code)
  ]))
 ]));
}
// Keep the original shared ?lang= links working alongside the static regional pages.
function regionCode(code){ return ({ja:'ja-JP',ko:'ko-KR',it:'it-IT'})[code]||code }
function route(code,name='index'){
 return name+(code==='en-US'?'':'.'+regionCode(code))+'.html';
}
function pageMetadata(info){
 const words=ConsolesSections[locale];
 const home=info.id==='all';
 document.title=home?words.head:'Consoles · '+format(copy.systemTitle,{system:info.name});
 $('meta[name=description]').content=info.lead;
 $('meta[property="og:title"]').content=document.title;
 $('meta[property="og:description"]').content=info.lead;
 $('meta[property="og:locale"]').content=root.lang.replace('-','_');
 const siteLink=(name,code=locale)=>{
   const url=new URL(route(code,name),location.href);
   if(!home)url.searchParams.set('system',name==='index'?info.slug:info.id==='dc'?'dreamcast':info.id);
   return url;
 };
 for(const a of $$('[data-media]'))a.href=siteLink('media-library').href;
 for(const link of $$('link[hreflang]')){
   const code=link.hreflang==='x-default'?'en-US':matchLocale(link.hreflang);
   if(code)link.href=siteLink('index',code).href;
 }
 const card=$('meta[property="og:image"]');
 const language=locale.split('-')[0];
 card.content=new URL('assets/brand/og-image'+(language==='en'?'':'-'+language)+'.png',location.href).href;
 const canonical=$('link[rel=canonical]');
 if(canonical){
   const url=siteLink('index');
   if(home&&locale==='en-US')url.pathname=url.pathname.replace(/index\.html$/,'');
   canonical.href=url.href;
   const social=$('meta[property="og:url"]');
   if(social)social.content=url.href;
 }
}

const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
let mode='all',visible=false,started=false,first=true;
const video=$('.tv video'),narrow=matchMedia('(max-width:735px)');
const text=(s,v)=>{$(s).textContent=v};
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Mirrors ConsolesMetadata/ThumbHash.swift. The decoded colors are sRGB.
function decodeThumb(str) {
  if (!str) return null;
  let b;
  try { b = Uint8Array.from(atob(str), s => s.charCodeAt(0)); }
  catch { return null; }
  if (b.length < 5) return null;
  const head = b[0] | b[1] << 8 | b[2] << 16;
  const flags = b[3] | b[4] << 8;
  const alpha = head >> 23, landscape = flags >> 15, short = flags & 7;
  if (alpha ? b.length < 6 : !short) return null;
  const long = alpha ? 5 : 7;
  const nx = landscape ? long : short, ny = landscape ? short : long;
  const ratio = Math.max(1,nx) / Math.max(1,ny);
  const w = ratio > 1 ? 32 : Math.round(32 * ratio);
  const h = ratio > 1 ? Math.round(32 / ratio) : 32;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const pixels = ctx.createImageData(w,h);
  let nibble = alpha ? 12 : 10;
  function terms(cols,rows,scale) {
    const out = [];
    for (let y = 0; y < rows; y++) {
      for (let x = y ? 0 : 1; x * rows < cols * (rows - y); x++,nibble++) {
        if ((nibble >> 1) >= b.length) continue;
        const q = b[nibble >> 1] >> (4 * (nibble % 2)) & 15;
        out.push([x,y,(q / 7.5 - 1) * scale]);
      }
    }
    return out;
  }
  const lDC = (head & 63) / 63, pDC = (head >> 6 & 63) / 31.5 - 1;
  const qDC = (head >> 12 & 63) / 31.5 - 1, aDC = alpha ? (b[5] & 15) / 15 : 1;
  const lAC = terms(Math.max(3,nx),Math.max(3,ny),(head >> 18 & 31) / 31);
  const pAC = terms(3,3,(flags >> 3 & 63) / 63 * 1.25);
  const qAC = terms(3,3,(flags >> 9 & 63) / 63 * 1.25);
  const aAC = alpha ? terms(5,5,(b[5] >> 4) / 15) : [];
  const basis = n => Array.from({length:n},(_,pos) =>
    Array.from({length:7},(_,k) => Math.cos(Math.PI / n * (pos + 0.5) * k)));
  const byte = f => Math.trunc(255 * Math.min(1,Math.max(0,f)));
  const cols = basis(w), rows = basis(h);
  let i = 0;
  for (const row of rows) for (const col of cols) {
    const sample = (dc,ac) => ac.reduce((s,[x,y,v]) => s + v * col[x] * row[y] * 2,dc);
    const l = sample(lDC,lAC), p = sample(pDC,pAC), q = sample(qDC,qAC);
    const blue = l - 2 / 3 * p, red = (3 * l - blue + q) / 2;
    pixels.data[i++] = byte(red);
    pixels.data[i++] = byte(red - q);
    pixels.data[i++] = byte(blue);
    pixels.data[i++] = byte(sample(aDC,aAC));
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

function arrangeHardware(k){
 const stage=$('.orbit'), ids=hardware.placements[k], pair=ids.length===2;
 stage.classList.toggle('has-pair',pair);
 stage.classList.toggle('single',!pair);
 $$('.drawing').forEach(img=>img.remove());
 const layers=pair?[ids[1],ids[0]]:ids;
 const drawings=layers.map((id,i)=>{
  const image=new Image(),{img,w,h}=hardware.drawings[id],aspect=w/h;
  const left=pair&&i===0;
  image.alt='';image.width=w;image.height=h;
  image.className='drawing'+(aspect<.85?' portrait':'')+(aspect<.5?' tower':'');
  const width=Math.min(left?37:34,aspect*(left?43:43));
  image.style.width=width+'%';
  image.src=img;
  if(!first&&!reduce.matches)image.animate([{scale:'.86',opacity:0},{scale:'1',opacity:1}],{duration:360,easing:'ease-out'});
  return image;
 });
 stage.prepend(...drawings);
}

const thumbCache=new Map();
function coverTint(id){
 if(!thumbs[id])return '';
 if(!thumbCache.has(id)){
  const tiny=decodeThumb(thumbs[id]);
  thumbCache.set(id,tiny?'url('+tiny.toDataURL()+')':'');
 }
 return thumbCache.get(id);
}
const art=g=>{
 const [w,h]=artSizes[g.id]||[256,256];
 const tint=coverTint(g.id);
 const background=tint?' style="background-image:'+tint+'"':'';
 return '<div class="slot"><img draggable="false" alt="" width="'+w+'" height="'+h+'"'+background+' src="'+assets[g.id]+'"></div><b>'+escapeText(g.title)+'</b><small>'+g.system+'</small>';
};

// The public gallery order also defines Previous and Next.
const picker=$('#picker'), choose=$('#choose'), filter=$('#filter'), grid=$('#flavor-grid');
const groups=['All',...new Set(directory.map(item=>item.brand).filter(Boolean))];
const fold=v=>v.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let family='All', bag=[];
const fan='<i class="fan" aria-hidden="true"><i></i><i></i><i></i></i>';
function refreshChoices(){
 const terms=filter.value.trim().split(/\s+/).map(fold).filter(Boolean);
 // Keep the controls still when fewer rows match.
 if(picker.open&&!narrow.matches&&!picker.style.marginTop)picker.style.marginTop=picker.offsetTop+'px';
 const phrase=fold(filter.value);
 const rank=b=>{
  const item=editions[b.dataset.pick];
  if(!phrase)return 0;
  if([item.id,fold(item.name)].includes(phrase))return 0;
  if(fold(item.name).startsWith(phrase))return 1;
  return 2;
 };
 grid.replaceChildren(...[...flavorButtons].sort((a,b)=>rank(a)-rank(b)));
 let count=0;
 for(const b of flavorButtons){
  const entry=editions[b.dataset.pick];
  b.hidden=(family!=='All'&&entry.brand!==family)||!terms.every(t=>entry.index.includes(t));
  if(!b.hidden)count++;
 }
 for(const b of $$('.makers button'))b.setAttribute('aria-pressed',String(b.dataset.maker===family));
 $('#no-match').hidden=count!==0;text('#filtered-count',format(count===1?copy.result:copy.results,{n:count}));
 $('.choices').scrollTop=0;
}
function resetChoices(){
 family='All';filter.value='';$('.makers').scrollLeft=0;
 refreshChoices();
}
for(const maker of groups){
 const b=document.createElement('button');
 b.dataset.maker=maker;
 b.onclick=()=>{
  family=maker;refreshChoices();
  b.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduce.matches?'instant':'smooth'});
 };
 $('.makers').append(b);
}
for(const entry of directory){
 const {id,name,glyph}=entry;
 const b=document.createElement('button');
 b.dataset.pick=id;b.className='swatch';b.setAttribute('aria-label',name);
 b.innerHTML=icon(glyph)+'<b>'+name+'</b>';

 b.onclick=()=>{picker.close();pick(id,true)};
 grid.append(b);
}
const flavorButtons=$$('[data-pick]');
function updateBar(info){
 for(const b of flavorButtons)b.setAttribute('aria-pressed',String(b.dataset.pick===mode));
 $('#current').innerHTML=(mode==='all'?fan:icon(info.glyph))+'<span>'+info.name+'</span>';
 $('#current').dataset.size=info.name.length>14?'long':'';
 choose.setAttribute('aria-label',format(copy.pickCurrent,{system:info.name}));
 choose.title=copy.choose41;
 $('#previous').title=editions[neighbor(-1)].name;$('#following').title=editions[neighbor(1)].name;
}
window.addEventListener('resize',()=>{picker.style.marginTop=''});
function openPicker(){
 picker.style.marginTop='';
 resetChoices();choose.setAttribute('aria-expanded','true');
 filter.autofocus=!narrow.matches;
 $('#dismiss').autofocus=narrow.matches;
 picker.showModal();
 const current=grid.querySelector('[aria-pressed=true]');
 current.scrollIntoView({block:'nearest',behavior:'instant'});
 if(!narrow.matches)filter.focus({preventScroll:true});
}
choose.onclick=openPicker;
picker.onclose=()=>{choose.setAttribute('aria-expanded','false');choose.focus({preventScroll:true})};
picker.addEventListener('click',e=>{
 if(e.target!==picker)return;
 const b=picker.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)picker.close();
});
$('#dismiss').onclick=()=>picker.close();
$('#reset-filter').onclick=()=>{resetChoices();if(!narrow.matches)filter.focus()};
filter.oninput=refreshChoices;
picker.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 const list=$$('.swatch:not([hidden])');
 if(!list.length)return;
 if(e.target===filter){
  if(e.key==='Enter'&&filter.value.trim()){e.preventDefault();list[0].click()}
  if(e.key==='ArrowDown'){e.preventDefault();list[0].focus()}
  return;
 }
 if(!e.target.matches('.swatch'))return;
 const columns=Number(getComputedStyle(picker).getPropertyValue('--cols'));
 const pos=list.indexOf(e.target);
 const target={ArrowUp:pos-columns,ArrowDown:pos+columns,ArrowLeft:pos-1,ArrowRight:pos+1,Home:0,End:list.length-1}[e.key];
 if(target==null)return;
 e.preventDefault();
 if(target<0&&e.key==='ArrowUp')filter.focus();
 else list[Math.min(list.length-1,Math.max(0,target))].focus();
});
const neighbor=step=>keys[(keys.indexOf(mode)+step+keys.length)%keys.length];
$('#previous').onclick=()=>pick(neighbor(-1),true);
$('#following').onclick=()=>pick(neighbor(1),true);
$('.shuffle').onclick=()=>{
 bag=bag.filter(k=>k!==mode);
 if(!bag.length)bag=keys.filter(k=>k!=='all'&&k!==mode);
 pick(bag.splice(Math.floor(Math.random()*bag.length),1)[0],true);
};
$('.logo').onclick=e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
 if(mode!=='all'){
  e.preventDefault();pick('all',true,'top');
  window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
 }
};
document.addEventListener('keydown',e=>{
 if(picker.open||gallery.open||viewer.open||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.matches('input,video,textarea,summary,select'))return;
 if(e.key==='/'){e.preventDefault();openPicker();filter.focus()}
 if(e.target.closest('.flavors')||e.target===document.body){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pick(neighbor(e.key==='ArrowLeft'?-1:1),true)}
 }
});
// Fit the longest system names on the same two-line headline without clipping.
function fitHeadline(){
 const headline=$('h1');
 headline.style.fontSize='';
 const width=innerWidth<=735?headline.clientWidth:headline.clientWidth*.99;
 // Rounded fonts can change optical size as the text shrinks.
 for(let pass=0;pass<3&&width>0;pass++){
  const longest=Math.max($('#line1').offsetWidth,$('#line2').offsetWidth);
  if(longest<=width)break;
  headline.style.fontSize=(parseFloat(getComputedStyle(headline).fontSize)*(width-1)/longest)+'px';
 }
}
let lastWidth=0;
new ResizeObserver(entries=>{
 const w=entries[0].contentRect.width;
 if(lastWidth!==w){lastWidth=w;fitHeadline()}
}).observe($('.hero-row'));
// Each game owns a list of captures. A reference may point to a device shot
// already on this page, so opening the gallery needs no network connection.
const gallery=$('#gallery'),clip=$('#clip'),frame=$('#frame'),shelf=$('#shelf'),takes=$('#takes');
const byId=new Map(Object.values(games).flat().map(g=>[g.id,g]));
const mediaTypes={phone:'iPhone',ipad:'iPad',mac:'Mac',tv:'Apple TV',xr:'Apple Vision Pro'};
const galleryItems=id=>{
 const g=byId.get(id);
 const shots=(mode==='all'&&native.gallery.overview?.[id])||native.gallery.games[id];
 const media=shots.map(([ref,caption,replay,ratio])=>{
  // The regional Mac info panel shows Tetris Worlds. California Games
  // has a matching localized save browser, so keep each gallery game-specific.
  if(locale!=='en-US'&&ref==='all.mac.info'){ref='all.mac.saves';caption='Saves'}
  else if(locale!=='en-US'&&ref==='extra.mac.tetris-worlds-info')ref='all.mac.info';
  const [flavor,type,scene]=ref.split('.');
  const src=flavor==='extra'?native.gallery.assets[scene]:native.variants[flavor][type][scene];
  const movie=replay&&(captures[replay]?.clip||native.gallery.assets[replay]);
  return {src,type,movie,ratio,caption:copy[caption]+' · '+mediaTypes[type]};
 });
 if(shots[0][1]==='Full screen'&&media[0].type==='ipad'){
  const [top,height]=g.id==='4f473c4778'?[312,1186]:[150,1376];
  media.unshift({...media[0],caption:copy.Gameplay+' · iPad',type:'field',ratio:2064/height,offset:(100*top/(2752-height))+'%'});
 }
 // When browsing a shelf on a device, open that device’s details first.
 if(shots[0][1]==='Get Info'){
  const preferred=media.findIndex(t=>t.type===activeDevice);
  if(preferred>0)media.unshift(...media.splice(preferred,1));
 }
 return {g,media};
};
let reel=[],indexOfGame=0,indexOfTake=0,resumeFeature=false;
function renderGallery(){
 reel=native.gallery.editions[mode].map(galleryItems);
 const movies=reel.some(({media})=>media.some(t=>t.movie));
 text('#lib-text',movies?copy.watch:copy.inspect);
 const [prefix,red,suffix]=editions[mode].library.split('*');
 text('#lib-title',prefix);
 if(red){
  const emphasis=document.createElement('em');
  emphasis.textContent=red;$('#lib-title').append(emphasis,suffix);
 }
 shelf.replaceChildren();
 for(const [i,{g,media}] of reel.entries()){
  media.push({type:'cover',src:assets[g.id],caption:copy.cover});
  const b=document.createElement('button');
  b.className='tile';
  b.innerHTML=art(g);
  const movie=media.find(t=>t.movie);
  const kind=movie?movie.caption.split(' · ')[0]:copy.screenshots;
  const hint=b.querySelector('small');
  hint.className='kind';
  hint.innerHTML=icon(movie?'movie-mark':'image-mark')+escapeText(mode==='all'?g.system:kind);
  b.setAttribute('aria-haspopup','dialog');
  b.setAttribute('aria-label',format(copy.view,{game:g.title+' · '+g.system+' · '+kind}));
  b.onclick=()=>openGame(i);
  shelf.append(b);
 }
}
function openGame(i){
 resumeFeature=!video.paused;
 video.pause();
 gallery.showModal();
 setGame(i);
}
function stopClip(){
 clip.pause();
 if(clip.hasAttribute('src')){clip.removeAttribute('src');clip.removeAttribute('poster');clip.load()}
}
function setGame(i){
 indexOfGame=(i+reel.length)%reel.length;
 const {g,media}=reel[indexOfGame];
 gallery.style.setProperty('--wash',coverTint(g.id)||'none');
 text('#game-name',g.title);
 text('#game-meta',[g.system,g.year].filter(Boolean).join(' · '));
 $('#jacket').src=assets[g.id];
 takes.replaceChildren();
 takes.hidden=media.length===1;
 for(const [j,t] of media.entries()){
  const b=document.createElement('button'),img=new Image();
  img.src=t.src;img.alt='';img.draggable=false;
  img.dataset.type=t.type;
  if(t.offset)img.style.setProperty('--offset',t.offset);
  b.setAttribute('aria-label',t.caption);
  b.title=t.caption;
  b.append(img);
  if(t.movie)b.insertAdjacentHTML('beforeend',icon('movie-mark'));
  b.onclick=()=>setTake(j,true);
  takes.append(b);
 }
 takes.scrollLeft=0;
 setTake(0,false);
}
function setTake(j,requested){
 const {g,media}=reel[indexOfGame];
 indexOfTake=(j+media.length)%media.length;
 const t=media[indexOfTake],desc=g.title+' · '+t.caption;
 for(const [n,b] of Array.from(takes.children).entries())b.setAttribute('aria-pressed',String(n===indexOfTake));
 if(!takes.hidden){
  const b=takes.children[indexOfTake];
  takes.scrollLeft+=b.getBoundingClientRect().left-takes.getBoundingClientRect().left-(takes.clientWidth-b.offsetWidth)/2;
 }
 stopClip();
 text('#take-name',t.caption);
 frame.hidden=!!t.movie;
 clip.hidden=!t.movie;
 if(t.movie){
  clip.style.setProperty('--scene-ratio',t.ratio||'16 / 9');
  clip.setAttribute('aria-label',desc);
  clip.poster=t.src;clip.src=t.movie;
  if(requested||!reduce.matches)clip.play().catch(()=>{});
 }else{
  if(t.offset){
   frame.style.setProperty('--ratio',t.ratio);
   frame.style.setProperty('--offset',t.offset);
  }
  frame.alt=desc;frame.dataset.type=t.type;frame.src=t.src;
  frame.onclick=()=>showImage(frame);
 }
 if(!reduce.matches)$('#media-frame').animate([{opacity:.32},{opacity:1}],{duration:210,easing:'ease-out'});
}
$('#game-back').onclick=()=>setGame(indexOfGame-1);
$('#game-next').onclick=()=>setGame(indexOfGame+1);
$('.gallery-close').onclick=()=>{stopClip();gallery.close()};
gallery.addEventListener('keydown',e=>{
 if(viewer.open||e.target===clip||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 const delta={ArrowLeft:-1,ArrowRight:1}[e.key];
 if(!delta)return;
 e.preventDefault();
 if(e.target.closest('#takes')){
  setTake(indexOfTake+delta,true);
  takes.children[indexOfTake].focus({preventScroll:true});
 }else setGame(indexOfGame+delta);
});
let swipe;
const surface=$('#media-frame');
surface.addEventListener('touchstart',e=>{
 const t=e.touches[0];
 swipe=e.touches.length===1&&(clip.hidden||t.clientY<clip.getBoundingClientRect().bottom-60)?[t.clientX,t.clientY]:null;
},{passive:true});
surface.addEventListener('touchend',e=>{
 if(!swipe)return;
 const t=e.changedTouches[0],dx=t.clientX-swipe[0],dy=t.clientY-swipe[1];swipe=null;
 if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))setGame(indexOfGame-Math.sign(dx));
},{passive:true});
surface.addEventListener('touchcancel',()=>{swipe=null});
gallery.addEventListener('close',()=>{
 if(gallery.open)return;
 stopClip();frame.removeAttribute('src');takes.replaceChildren();
 if(resumeFeature&&visible&&captures[mode]?.clip&&!reduce.matches)video.play().catch(()=>{});
});
const palettes=$$('#palettes button');
function setPalette(i){
 palettes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 video.style.filter=['none','sepia(1) saturate(2.2) hue-rotate(37deg) brightness(.84)','sepia(.5) saturate(.7) brightness(.94) contrast(.86)'][i];
}
palettes.forEach((b,i)=>b.onclick=()=>setPalette(i));
function playIfVisible(){
 if(visible&&!gallery.open&&!reduce.matches&&!started&&captures[mode]?.clip){
   started=true;
   video.play().catch(()=>{});
 }
}
new IntersectionObserver(entries=>{
 visible=entries[0].isIntersecting;
 if(visible)playIfVisible();else if(!video.paused){video.pause();started=false}
},{threshold:.33}).observe($('.tv'));
// Show the same library across builds of the app for each Apple platform.
const tour=$('#device-tour'),deviceBar=$('.platforms'),viewer=$('#viewer'),zoomPane=$('.actual-size');
const units={phone:['iPhone','iOS'],ipad:['iPad','iPadOS'],mac:['Mac','macOS'],tv:['Apple TV','tvOS'],xr:['Apple Vision Pro','visionOS']};
const deviceIds=Object.keys(units),plainLabels=Array.from(deviceBar.children);
const shotsByDevice={};
function requestedDevice(){
 const param=new URL(location.href).searchParams.get('device');
 return deviceIds.includes(param)?param:(narrow.matches?'phone':'mac');
}
let activeDevice=requestedDevice();
function recordRoute(url,replace=false){
 const state={edition:mode,language:locale,device:activeDevice};
 try{
  history[replace?'replaceState':'pushState'](state,'',url);
 }catch{
  // A local-file preview or an unusually fast run of clicks can hit WebKit's history limit.
  // Keep the interface responsive even when the browser declines this extra entry.
 }
}
const tabButtons=plainLabels.map((label,index)=>{
 const b=document.createElement('button'),unit=deviceIds[index];
 b.append(label.cloneNode(true));b.setAttribute('aria-controls','device-tour');
 b.dataset.unit=unit;b.onclick=()=>switchDevice(unit);
 return b;
});
const userScroll=()=>reduce.matches?'instant':'smooth';
function switchDevice(unit){
 activeDevice=unit;renderDevice();renderGallery();
 const current=new URL(location.href);current.searchParams.set('device',unit);
 recordRoute(current,true);
 const top=$('.devices').getBoundingClientRect().top-$('#topbar').offsetHeight;
 if(Math.abs(top)>12) $('.devices').scrollIntoView({block:'start',behavior:userScroll()});
}
deviceBar.addEventListener('keydown',e=>{
 if(!e.target.closest('button'))return;
 const delta={ArrowLeft:-1,ArrowRight:1}[e.key];
 if(!delta)return;
 e.preventDefault();
 const i=(deviceIds.indexOf(activeDevice)+delta+deviceIds.length)%deviceIds.length;
 switchDevice(deviceIds[i]);tabButtons[i].focus({preventScroll:true});
});
function setTour(k){
 const assets=native.variants[k],available=!!assets,hero=$('.phone-product');
 root.toggleAttribute('data-native',available);
 tour.hidden=hero.hidden=!available;
 deviceBar.replaceChildren(...(available?tabButtons:plainLabels));
 $('.more').href='#devices';
 if(!available)return;
 text('#action-label',copy.action);
 $('.display').src=assets.phone.library;
 const featured=native.gallery.editions[k].slice(0,2).map(id=>byId.get(id).title);
 $('#art').setAttribute('aria-label',format(copy.art,{system:editions[k].name,games:new Intl.ListFormat(locale).format(featured)}));
 renderDevice();
}
function renderDevice(){
 const unit=activeDevice,scenes=native.variants[mode][unit],data=units[unit];
 const game=byId.get(native.gallery.editions[mode][0]).title;
 const name=editions[mode].name;
 const [title,description]=(copy.tours[mode]||copy.tours.standard)[unit].map(value=>format(value,{system:name,game}));
 const order=Object.keys(scenes);
 let index=order.indexOf(shotsByDevice[unit]);
 if(index<0)index=0;
 tour.dataset.unit=unit;
 tabButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(unit===deviceIds[i])));
 text('#os-name',format(copy.os,{os:data[1]}));text('#feature',title);text('#feature-copy',description.replace(/([.!?])\.$/,'$1'));
 const moments=$('#moments'),image=$('#actual-shot');
 moments.hidden=order.length<2;moments.replaceChildren();
 function selectMoment(i){
  index=(i+order.length)%order.length;
  const key=order[index],name=copy[key],context=editions[mode].name;
  // The initial choice is specific to the edition. Only explicit choices carry over.
  const label=context+' · '+data[0]+' · '+name;
  image.alt=label;image.src=scenes[key];
  $('#enlarge').setAttribute('aria-label',format(copy.enlarge,{screen:label}));
  text('#tour-description',label);
  for(const [j,button] of Array.from(moments.children).entries())button.setAttribute('aria-pressed',String(index===j));
  if(!first&&!reduce.matches)image.animate([{opacity:.55},{opacity:1}],{duration:240,easing:'ease-out'});
 }
 function change(i){selectMoment(i);shotsByDevice[unit]=order[index]}
 order.forEach((key,i)=>{
  const b=document.createElement('button');
  b.textContent=copy[key];b.onclick=()=>change(i);moments.append(b);
 });
 selectMoment(index);
 const enlarge=$('#enlarge');
 let drag,swiped=false;
 enlarge.onpointerdown=e=>{drag=[e.clientX,e.clientY];swiped=false;enlarge.setPointerCapture(e.pointerId)};
 enlarge.onpointerup=e=>{
  if(!drag)return;
  const x=e.clientX-drag[0],y=e.clientY-drag[1];drag=null;
  if(order.length>1&&Math.abs(x)>42&&Math.abs(x)>Math.abs(y)){change(index-Math.sign(x));swiped=true}
 };
 enlarge.onpointercancel=()=>{drag=null};
 enlarge.onclick=e=>{
  if(e.detail&&swiped){swiped=false;return}
  showImage(image);
 };
}
function showImage(image){
 const large=$('.actual-size img');
 large.src=image.src;large.alt=image.alt;text('#view-title',image.alt);
 zoomPane.classList.remove('magnified');viewer.showModal();
}
frame.setAttribute('role','button');frame.tabIndex=0;
frame.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();showImage(frame)}
};
$('.shrink').onclick=()=>viewer.close();
zoomPane.onclick=e=>{
 if(e.target===zoomPane){viewer.close();return}
 const rect=e.target.getBoundingClientRect();
 const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
 if(zoomPane.classList.toggle('magnified')){
  zoomPane.scrollLeft=x*zoomPane.scrollWidth-zoomPane.clientWidth/2;
  zoomPane.scrollTop=y*zoomPane.scrollHeight-zoomPane.clientHeight/2;
 }
};
$('.housing').src=native.frame;
tour.style.setProperty('--front','url("'+native.front+'")');


// Four views of the common library, photographed with the same games as the store.
const topics=$$('.chapter button');
const displays=$$('.exhibit button');
const stages=[
 [['mac','collection'],['phone','collection']],
 [['ipad','saves'],['phone','saves']],
 [['tv','collection'],['phone','collection']],
 [['mac','play'],['phone','play']]
];
let chapterIndex=0;
function openChapter(index){
 chapterIndex=index;
 const stage=$('.exhibit');
 stage.dataset.scene=['collection','save','sync','control'][index];
 topics.forEach((button,n)=>{
   button.setAttribute('aria-expanded',String(n===index));
   button.setAttribute('aria-disabled',String(n===index));
   document.getElementById(button.getAttribute('aria-controls')).hidden=n!==index;
 });
 for(const [i,[unit,key]] of stages[index].entries()){
   const button=displays[i], image=button.querySelector('img');
   const label=units[unit][0]+' · '+copy[key];
   button.setAttribute('aria-label',format(copy.enlarge,{screen:label}));
   image.alt=label;
   image.src=native.variants.all[unit][key];
   button.onclick=()=>showImage(image);
   if(root.hasAttribute('data-interactive')&&!reduce.matches)image.animate([{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:340});
 }
}
topics.forEach((b,i)=>b.onclick=()=>openChapter(i));
for(const [selector,count] of [['.five',5],['.fifteen',15]]){
 const group=$('.chips'+selector);
 for(let i=0;i<count;i++)group.append(document.createElement('i'));
}

// The inline system browser shares the same data, theme variables and selection as the header.
const modelList=$('#models'),brandBar=$('.brands');
const families=groups.filter(group=>group!=='All');
let shownBrand='',shownModel='';
function printModel(id){
 shownModel=id;
 const entry=editions[id];
 const panel=$('.hardware-print');
 panel.dataset.model=id;
 const stage=panel.querySelector('.drawing-stage');
 stage.replaceChildren();
 const placements=hardware.placements[id];
 for(const source of placements){
  const {w,h,img}=hardware.drawings[source];
  const artwork=new Image();
  artwork.alt='';artwork.width=w;artwork.height=h;artwork.loading='lazy';artwork.src=img;
  stage.append(artwork);
 }
 for(const b of modelList.children)b.setAttribute('aria-pressed',String(b.dataset.model===id));
 text('#model-name',entry.name);
 text('.model-number',String(keys.indexOf(id)).padStart(2,'0')+' / 41');
 const target=new URL(location.href);
 target.searchParams.delete('gallery');target.searchParams.set('system',entry.slug);target.hash='library';
 $('.browse-model').href=target.href;
 $('.browse-model').setAttribute('aria-label',copy.gallery+' · '+entry.name);
}
function browseFamily(brand,model){
 shownBrand=brand;
 for(const item of brandBar.children){
  item.textContent=item.dataset.family==='Others'?copy.other:item.dataset.family;
  item.setAttribute('aria-pressed',String(item.dataset.family===brand));
 }
 modelList.replaceChildren();
 const list=directory.filter(it=>it.brand===brand);
 for(const item of list){
  const b=document.createElement('button');
  b.dataset.model=item.id;
  b.innerHTML=icon(item.glyph)+'<span>'+escapeText(editions[item.id].name)+'</span>';
  b.onclick=()=>printModel(item.id);
  modelList.append(b);
 }
 printModel(model||list[0].id);
}
for(const brand of families){
 const b=document.createElement('button');
 b.dataset.family=brand;
 b.onclick=()=>browseFamily(brand);
 brandBar.append(b);
}
$('.browse-model').onclick=event=>{
 if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 event.preventDefault();
 if(mode!==shownModel)pick(shownModel,true,'library');
 else if(location.hash!=='#library')recordRoute('#library');
 $('#library').scrollIntoView({behavior:userScroll()});
 $('#lib-title').tabIndex=-1;$('#lib-title').focus({preventScroll:true});
};
let lastEdition;
function refreshSections(k,changed){
 if(changed)openChapter(chapterIndex);
 const model=lastEdition===k&&shownModel?shownModel:k==='all'?'gb':k;
 browseFamily(editions[model].brand,model);
 lastEdition=k;
}


const fromURL=()=>{
 const params=new URL(location.href).searchParams;
 const value=params.get('system')||params.get('gallery');
 if(!value)return 'all';
 const legacy={playstation:'ps1',genesis:'gen',saturn:'sat',supervision:'sv',odyssey2:'o2'};
 return legacy[value]||directory.find(item=>[item.slug,item.id,item.name].some(label=>fold(label)===fold(value)))?.id||'all';
};
languageSelect.onchange=()=>{
 const code=languageSelect.value;
 try{localStorage.setItem('consoles.language',code)}catch{}
 pick(mode,true,null,code);
};
function pick(k,write,hash,code=locale||preferredLocale()){
 const changed=locale!==code;
 if(k===mode&&!first&&!changed)return;
 // Keep the same part of the page in view when the library or replay changes height.
 const anchor=!first&&scrollY>100&&$$('#devices,#device-tour:not([hidden]),#library h2,#shelf,#in-play:not([hidden]),#sync,#systems,#price,#faq,#download').reverse()
    .find(el=>el.getBoundingClientRect().top<innerHeight*.5);
 const anchorY=anchor&&anchor.getBoundingClientRect().top;
 if(!first)root.dataset.interactive='';
 if(changed)localize(code);
 mode=k;
 const info=editions[k],media=captures[k];
 if(write){
  const url=new URL(location.href);
  if(hash)url.hash=hash;
  if(changed)url.searchParams.set('lang',code);
  url.searchParams.delete('gallery');
  if(info.slug)url.searchParams.set('system',info.slug);else url.searchParams.delete('system');
  recordRoute(url);
 }
 pageMetadata(info);
 root.dataset.flavor=k;arrangeHardware(k);
 root.dataset.pack=info.pack;root.dataset.media=k==='all'?'mix':info.isDisc?'disc':'cart';root.dataset.pattern=info.pattern;
 updateBar(info);
 $('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--color').trim();

 text('#line1',info.headline[0]);text('#line2',info.headline[1]);text('#lead',info.lead);fitHeadline();
 text('#cart-id',k==='all'?'CS — 41':k.toUpperCase()+' — '+String(keys.indexOf(k)).padStart(2,'0'));
 if(!first&&!reduce.matches){
   for(const selector of ['.intro h1','.intro p','.play-text','.library h2']){
    $(selector).animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
   }
   $$('.shine').forEach((s,i)=>s.animate([{transform:'scale(.5) rotate(-65deg)'},{transform:'scale(1.4) rotate(-20deg)'},{transform:'none'}],{duration:470,delay:60*i}));
 }
 first=false;
 renderGallery();
 if(media){
  const standard=special.includes(k);
  text('#play-title',standard?info.play:media.title.replace(/[.]?$/,'.').replace(/([!?])\.$/,'$1'));
  text('#play-body',standard?info.body:copy.sync);
  text('#caption',standard?info.caption:[media.title,info.name,copy[media.kind]].join(' · '));
 }
 // Most systems already cover import in their first answer.
 $('[data-site="importQuestion"]').parentElement.hidden=info.q===format(copy.q,{system:info.name});
 text('#q-system',info.q);text('#q-copy',info.answer);
 $('#palettes').hidden=k!=='gb';setPalette(0);
 video.pause();started=false;video.hidden=!media?.clip;$('#still').hidden=!media||!!media.clip;
 text('#action-label',media?copy.action:copy.explore);
 setTour(k);
 refreshSections(k,changed);
 $('#in-play').hidden=!media;
 if(!media?.clip&&video.hasAttribute('src')){video.removeAttribute('src');video.removeAttribute('poster');video.load()}
 if(media?.clip){
  video.style.aspectRatio=media.width?media.width+' / '+media.height:'';video.poster=media.poster;video.src=media.clip;video.setAttribute('aria-label',$('#caption').textContent);video.load();playIfVisible();
 }else if(media){
  $('#still').width=media.width||640;$('#still').height=media.height||480;
  $('#still').style.aspectRatio=(media.width||640)+' / '+(media.height||480);
  $('#still').src=media.poster;$('#still').alt=k==='dc'?copy.taxi:$('#caption').textContent;

 }
 if(anchor){
  const delta=anchor.getBoundingClientRect().top-anchorY;
  if(Math.abs(delta)>.5)window.scrollBy({top:delta,behavior:'instant'});
 }
}
window.addEventListener('popstate',e=>{
 for(const dialog of [viewer,picker,gallery])if(dialog.open)dialog.close();
 const device=e.state?.device||requestedDevice();
 const target=e.state?.edition||fromURL(), code=e.state?.language||preferredLocale();
 const changed=device!==activeDevice;
 activeDevice=device;
 if(mode!==target||locale!==code)pick(target,false,null,code);
 else if(changed){renderDevice();renderGallery()}
});
window.addEventListener('scroll',()=>$('#topbar').classList.toggle('scrolled',scrollY>280),{passive:true});
$('.hero').addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches)return;
 const s=$('.orbit').style;
 s.setProperty('--dx',((e.clientX/innerWidth-.5)*17)+'px');
 s.setProperty('--dy',((e.clientY/innerHeight-.5)*12)+'px');
});
$('.hero').addEventListener('pointerleave',()=>$('.orbit').removeAttribute('style'));
pick(fromURL(),false);
if(new URL(location.href).searchParams.has('gallery') && !location.hash)$('#library').scrollIntoView({behavior:'instant'});
recordRoute(location.href,true);
})();
