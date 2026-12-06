(function(){
'use strict';
var SHOW_CHECKS=false; // 미리보기에서만 [원장님 확인] 표시. 공개용은 false
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var root=document.documentElement;root.classList.remove('nojs');
if(SHOW_CHECKS)document.body.classList.add('show-checks');
var NAMES={scalp:'두피문신',ext:'탈모붙임머리 · 증모술',hair:'붙임머리',tattoo:'타투'};
var G=window.GALLERY||{},IG=window.IG||{};
function code(u){var m=/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/.exec(u||'');return m?m[1]:null}
/* intro */
var intro=$('#intro');
function endIntro(){if(!intro)return;intro.classList.add('done');intro.style.pointerEvents='none';try{sessionStorage.setItem('dgi','1')}catch(e){}}
try{if(sessionStorage.getItem('dgi')==='1'&&!/[?&]intro=1/.test(location.search))endIntro()}catch(e){}
if(intro){intro.addEventListener('animationend',function(e){if(e.animationName==='introOut')endIntro()});setTimeout(endIntro,5200);intro.addEventListener('click',endIntro)}
/* bar + start block */
var bar=$('#bar');
var start=$('#start');
function setHeaderH(){
  if(bar && bar.classList.contains('on')){
    root.style.setProperty('--header-h', Math.ceil(bar.offsetHeight)+'px');
  } else if(start){
    root.style.setProperty('--header-h', Math.max(0, Math.ceil(start.getBoundingClientRect().bottom))+'px');
  } else if(bar){
    root.style.setProperty('--header-h', Math.ceil(bar.offsetHeight)+'px');
  }
}
function lockRailTop(){
  if(!start) return;
  root.style.setProperty('--rail-top', Math.round(start.offsetHeight + 24)+'px');
}
var railEl=$('#rail');
var reduceMotion=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var railShift=0,railLastY=window.scrollY,railLastT=0,railStopTimer=0,railAnim=null,scrollQueued=false;
function setRailShift(y){
  railShift=y;
  if(!railEl||reduceMotion) return;
  railEl.style.transform=y?'translateY('+y.toFixed(2)+'px)':'translateY(0)';
}
function settleRail(){
  if(!railEl||reduceMotion){setRailShift(0);return}
  if(Math.abs(railShift)<0.4){setRailShift(0);return}
  if(railAnim){try{railAnim.cancel()}catch(e){}railAnim=null}
  var from=railShift;
  if(railEl.animate){
    railAnim=railEl.animate([
      {transform:'translateY('+from.toFixed(2)+'px)',offset:0},
      {transform:'translateY(-7px)',offset:.48},
      {transform:'translateY(0px)',offset:1}
    ],{duration:620,easing:'cubic-bezier(0.22, 0.82, 0.28, 1)',fill:'forwards'});
    railAnim.onfinish=function(){setRailShift(0);railAnim=null};
  }else setRailShift(0);
}
function layoutRail(){
  setHeaderH();
  lockRailTop();
}
function sc(){
  if(bar){
    var show=start ? start.getBoundingClientRect().bottom<=4 : window.scrollY>40;
    bar.classList.toggle('on', show);
  }
  setHeaderH();
  if(!railEl||reduceMotion) return;
  var now=performance.now(), y=window.scrollY;
  var dt=railLastT?Math.max(8,now-railLastT):16;
  var vel=Math.abs(y-railLastY)/dt;
  railLastY=y;railLastT=now;
  var target=Math.min(18,vel*90);
  railShift+=(target-railShift)*0.4;
  if(railAnim){try{railAnim.cancel()}catch(e){}railAnim=null}
  setRailShift(railShift);
  if(railStopTimer) clearTimeout(railStopTimer);
  railStopTimer=setTimeout(function(){railStopTimer=0;settleRail()},120);
}
layoutRail();
addEventListener('scroll',function(){
  if(scrollQueued) return;
  scrollQueued=true;
  requestAnimationFrame(function(){scrollQueued=false;sc()});
},{passive:true});
addEventListener('resize',layoutRail);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(layoutRail);

/* reveal */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(function(n){io.observe(n)})}else $$('.rv').forEach(function(n){n.classList.add('in')});
/* counts + strips */
function featUrl(k){return (IG[k]||{}).feature||''}
function featCode(k){return code(featUrl(k))}
var LOCAL_VID={DeOAEVQpBwh:1,DeSReR1zmvs:1,'DSIBKFYj78_':1,DePpzt8zrQ0:1};
function mountFeat(el,k){
  if(!el)return;
  var u=featUrl(k),c=code(u);
  if(!c){el.hidden=true;return}
  el.hidden=false;el.innerHTML='';
  var t=document.createElement('p');t.className='sec-t';t.style.marginTop='0';t.textContent='대표 영상 · 페이지에서 바로 보세요';
  var box=document.createElement('div');box.className='feat-frame';box.setAttribute('aria-label',NAMES[k]+' 대표 영상');
  if(LOCAL_VID[c]){
    var v=document.createElement('video');
    v.setAttribute('playsinline','');v.setAttribute('muted','');v.muted=true;v.loop=true;v.preload='none';
    v.poster='vid/'+c+'.webp';v.dataset.src='vid/'+c+'.mp4';
    box.appendChild(v);
    box.addEventListener('click',function(){
      if(!v.getAttribute('src')){v.src=v.dataset.src}
      if(v.paused){v.play();box.classList.add('on')}else{v.pause();box.classList.remove('on')}
    });
  }else{
    var img=new Image();img.src='img/ig/'+c+'.webp';img.alt=NAMES[k]+' 대표 영상 표지';img.loading='lazy';
    box.appendChild(img);
    box.addEventListener('click',function(){window.open(u,'_blank')});
  }
  var a=document.createElement('a');a.className='feat-open';a.href=u;a.target='_blank';a.rel='noopener';a.textContent='인스타그램에서 보기';
  a.addEventListener('click',function(e){e.stopPropagation()});
  el.appendChild(t);el.appendChild(box);el.appendChild(a);
}
var featIO=null;
function watchFeat(){
  if(!('IntersectionObserver' in window)){$$('.feat-frame video[data-src]').forEach(fillFeat);return}
  if(featIO)featIO.disconnect();
  featIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fillFeat(e.target);featIO.unobserve(e.target)}})},{rootMargin:'240px 0px',threshold:0.01});
  $$('.feat-frame video[data-src]').forEach(function(v){featIO.observe(v.parentNode)});
}
function fillFeat(box){
  if(!box)return;
  var v=box.querySelector('video[data-src]');
  if(v&&!v.getAttribute('src')) v.src=v.dataset.src;
}
Object.keys(NAMES).forEach(function(k){var n=(G[k]||[]).length;$$('[data-cnt="'+k+'"]').forEach(function(e){e.textContent=n?n:''});
 var st=$('[data-strip="'+k+'"]');if(st){(G[k]||[]).slice(0,10).forEach(function(p,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',NAMES[k]+' 사진 '+(i+1)+' 크게 보기');var im=new Image();im.src=p.t;im.alt=p.a;im.loading='lazy';im.decoding='async';im.width=118;im.height=157;b.appendChild(im);b.addEventListener('click',function(){openSheet(k,i)});st.appendChild(b)})}
 var cfg=IG[k]||{},a=$('[data-ig-main="'+k+'"]');
 if(a){var ac=cfg.accounts||[];if(ac[0]){a.href=ac[0].url;a.textContent='인스타그램 @'+ac[0].handle;if(ac[1]){var a2=a.cloneNode(true);a2.href=ac[1].url;a2.textContent='@'+ac[1].handle;a2.removeAttribute('data-ig-main');a.parentNode.appendChild(a2)}}else{a.style.display='none'}}
 mountFeat($('[data-feat="'+k+'"]'),k);
 igRow($('[data-igrow="'+k+'"]'),k)});
watchFeat();
function igRow(el,k){if(!el)return;el.innerHTML='';
 var skip=featCode(k),us=(IG[k]||{}).urls||[];
 us=us.filter(function(u){return code(u)!==skip});
 if(!us.length){var p=document.createElement('div');p.className='igph';p.textContent='인스타그램 게시물 주소를 넣으면 여기에 표시돼요';el.appendChild(p);return}
 us.forEach(function(u){var c=code(u);if(!c)return;var b=document.createElement('button');b.type='button';b.className='igt';b.setAttribute('aria-label','인스타그램 게시물 보기');var im=new Image();im.src='img/ig/'+c+'.webp';im.alt='인스타그램 게시물 표지 - 닷지스칼프';im.loading='lazy';im.decoding='async';im.onerror=function(){im.remove()};b.appendChild(im);b.addEventListener('click',function(){openEmbed(u)});el.appendChild(b)})}
/* embed */
var emb=$('#emb');
function openEmbed(u){var c=code(u);if(!c){window.open(u,'_blank');return}var box=$('#emBox');if(!box){window.open(u,'_blank');return}box.innerHTML='';$('#emL').href=u;$('#emL').textContent='인스타그램에서 보기';if(LOCAL_VID[c]){var v=document.createElement('video');v.setAttribute('playsinline','');v.controls=true;v.preload='metadata';v.poster='vid/'+c+'.webp';v.src='vid/'+c+'.mp4';box.appendChild(v)}else{var img=new Image();img.src='img/ig/'+c+'.webp';img.alt='인스타그램 게시물 표지';var a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.appendChild(img);box.appendChild(a)}emb.classList.add('open')}
function closeEmbed(){emb.classList.remove('open');var box=$('#emBox');if(box){box.querySelectorAll('video').forEach(function(v){try{v.pause();v.removeAttribute('src');v.load()}catch(e){}});box.innerHTML=''}}
$('#emX').addEventListener('click',closeEmbed);emb.addEventListener('click',function(e){if(e.target===emb)closeEmbed()});
/* sheet */
var sheet=$('#sheet'),shB=$('#shB'),tabs=$('#tabs'),cur='scalp',albumMode=false;
Object.keys(NAMES).forEach(function(k){var b=document.createElement('button');b.type='button';b.textContent=NAMES[k];b.dataset.k=k;b.addEventListener('click',function(){
  if(albumMode){var t=$('#album-'+k);if(t) t.scrollIntoView({block:'start'});$$('button',tabs).forEach(function(x){x.classList.toggle('on',x.dataset.k===k)});}
  else render(k);
});tabs.appendChild(b)});
function render(k,focus){cur=k;$('#shT').textContent=NAMES[k]+' 사진';$$('button',tabs).forEach(function(b){b.classList.toggle('on',b.dataset.k===k)});
 var on=$('.on',tabs);if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'});
 shB.innerHTML='';shB.scrollTop=0;var ps=G[k]||[],cfg=IG[k]||{},fc=featCode(k);
 var feat=document.createElement('div');feat.className='feat';mountFeat(feat,k);if(!feat.hidden)shB.appendChild(feat);
 var r=document.createElement('div');r.className='igrow';igRow(r,k);if(r.children.length){var t=document.createElement('p');t.className='sec-t';t.textContent='인스타그램 게시물·영상 (누르면 재생)';shB.appendChild(t);shB.appendChild(r)}
 var photos=ps.filter(function(p){return !p.ig || p.ig!==fc});
 if(k!=='tattoo'&&photos.length){
  var c=document.createElement('p');c.className='cnt';c.textContent='사진 '+photos.length+'장 · 누르면 크게 보여요';shB.appendChild(c);
  var g=document.createElement('div');g.className='grid';
  photos.forEach(function(p){var i=ps.indexOf(p);var b=document.createElement('button');b.type='button';if(p.ig)b.className='pl';var im=new Image();im.alt=p.a;im.loading='lazy';im.decoding='async';im.width=300;im.height=400;im.onload=function(){im.classList.add('ld')};im.src=p.t;b.appendChild(im);
   b.addEventListener('click',function(){if(p.ig){var u=(cfg.urls||[]).filter(function(x){return code(x)===p.ig})[0]||('https://www.instagram.com/p/'+p.ig+'/');openEmbed(u)}else openLb(k,i)});g.appendChild(b)});
  shB.appendChild(g);
 }
 (cfg.accounts||[]).forEach(function(a){var l=document.createElement('a');l.className='btn ig';l.style.cssText='display:inline-block;margin:14px 8px 0 0';l.href=a.url;l.target='_blank';l.rel='noopener';l.textContent='인스타그램 @'+a.handle;shB.appendChild(l)});
 watchFeat();
 if(typeof focus==='number'){var bt=$$('.grid button',shB)[focus];if(bt)bt.scrollIntoView({block:'center'})}}
function openSheet(k,i){albumMode=false;render(k,i);sheet.classList.add('open');document.body.classList.add('sheet-on');document.body.style.overflow='hidden';try{history.pushState({s:1},'')}catch(e){}}
function igCodes(k){var set={},fc=featCode(k);if(fc)set[fc]=1;((IG[k]||{}).urls||[]).forEach(function(u){var c=code(u);if(c)set[c]=1});return set}
function renderAlbum(){
  albumMode=true;cur='all';
  $('#shT').textContent='사진영상만 몰아보기';
  $$('button',tabs).forEach(function(b){b.classList.remove('on')});
  var first=$('button',tabs);if(first)first.classList.add('on');
  shB.innerHTML='';shB.scrollTop=0;
  Object.keys(NAMES).forEach(function(k){
    var sec=document.createElement('section');sec.className='album-sec';sec.id='album-'+k;
    var h=document.createElement('h3');h.className='album-h';h.textContent=NAMES[k];sec.appendChild(h);
    var cfg=IG[k]||{},fc=featCode(k),ps=G[k]||[];
    var photos=ps.filter(function(p){return !p.ig || !igCodes(k)[p.ig]});
    var igs=(cfg.urls||[]).filter(function(u){return code(u)&&code(u)!==fc});
    var vcount=fc&&LOCAL_VID[fc]?1:0;
    var cnt=document.createElement('p');cnt.className='album-cnt';
    var bits=[];if(vcount)bits.push('영상 '+vcount);if(igs.length)bits.push('게시물 '+igs.length);if(photos.length)bits.push('사진 '+photos.length+'장');
    cnt.textContent=bits.join(' · ');sec.appendChild(cnt);
    if(vcount){
      var wrap=document.createElement('div');wrap.className='album-vid';
      var v=document.createElement('video');v.setAttribute('playsinline','');v.setAttribute('controls','');v.preload='metadata';
      v.poster='vid/'+fc+'.webp';v.src='vid/'+fc+'.mp4';v.setAttribute('aria-label',NAMES[k]+' 영상');
      wrap.appendChild(v);sec.appendChild(wrap);
    }
    if(igs.length || photos.length){
      var g=document.createElement('div');g.className='grid';
      igs.forEach(function(u){
        var c=code(u);if(!c)return;
        var b=document.createElement('button');b.type='button';b.className='pl';b.setAttribute('aria-label',NAMES[k]+' 영상·게시물 보기');
        var im=new Image();im.alt=NAMES[k]+' 영상·게시물 표지';im.loading='lazy';im.decoding='async';im.width=300;im.height=400;
        im.onload=function(){im.classList.add('ld')};im.src='img/ig/'+c+'.webp';im.onerror=function(){im.remove()};
        b.appendChild(im);b.addEventListener('click',function(){openEmbed(u)});g.appendChild(b);
      });
      photos.forEach(function(p){
        var i=ps.indexOf(p);
        var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',p.a|| (NAMES[k]+' 사진'));
        var im=new Image();im.alt=p.a;im.loading='lazy';im.decoding='async';im.width=300;im.height=400;
        im.onload=function(){im.classList.add('ld')};im.src=p.t;
        b.appendChild(im);
        b.addEventListener('click',function(){if(p.ig){var u=(cfg.urls||[]).filter(function(x){return code(x)===p.ig})[0]||('https://www.instagram.com/p/'+p.ig+'/');openEmbed(u)}else openLb(k,i)});
        g.appendChild(b);
      });
      sec.appendChild(g);
    }
    shB.appendChild(sec);
  });
}
function openAlbum(){renderAlbum();sheet.classList.add('open');document.body.classList.add('sheet-on');document.body.style.overflow='hidden';try{history.pushState({s:1},'')}catch(e){}}
function closeSheet(){$$('video',sheet).forEach(function(v){try{v.pause()}catch(e){}});sheet.classList.remove('open');document.body.classList.remove('sheet-on');document.body.style.overflow='';albumMode=false;closeLb();closeEmbed();layoutRail()}
$('#shX').addEventListener('click',closeSheet);
var railAlbum=$('#railAlbum');if(railAlbum)railAlbum.addEventListener('click',openAlbum);
$$('[data-open]').forEach(function(b){b.addEventListener('click',function(){openSheet(b.dataset.open)})});
addEventListener('popstate',function(){if(sheet.classList.contains('open'))closeSheet()});
/* lightbox */
var lb=$('#lb'),li=0,lk='scalp';
function show(){var ps=G[lk]||[],p=ps[li];if(!p)return;var im=$('#lbI');im.style.opacity=.3;im.onload=function(){im.style.opacity=1};im.src=p.f;im.alt=p.a;$('#lbC').textContent=(li+1)+' / '+ps.length;$('#lbA').textContent=p.a;
 var n=ps[li+1];if(n)(new Image()).src=n.f}
function openLb(k,i){lk=k;li=i;lb.classList.add('open');show()}
function closeLb(){lb.classList.remove('open')}
function step(d){var n=(G[lk]||[]).length;li=(li+d+n)%n;show()}
$('#lbX').addEventListener('click',closeLb);$('#lbP').addEventListener('click',function(){step(-1)});$('#lbN').addEventListener('click',function(){step(1)});
lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
var sx=0,sy=0;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
lb.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1)},{passive:true});
addEventListener('keydown',function(e){if(lb.classList.contains('open')){if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1);else if(e.key==='Escape')closeLb()}else if(emb.classList.contains('open')){if(e.key==='Escape')closeEmbed()}else if(sheet.classList.contains('open')&&e.key==='Escape')closeSheet()});
})();
