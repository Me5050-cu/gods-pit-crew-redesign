(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const nav=$('#nav'), prog=$('#progress');
$('#menuBtn').addEventListener('click',e=>{const m=$('#menu');m.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',m.classList.contains('open'))});
$$('#menu a').forEach(a=>a.addEventListener('click',()=>$('#menu').classList.remove('open')));

// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach(el=>io.observe(el));

// counters
const fmt=n=>n.toLocaleString('en-US');
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);
  const el=e.target,to=+el.dataset.count,suf=el.dataset.suffix||'';if(reduce){el.textContent=fmt(to)+suf;return}
  const t0=performance.now(),d=1800;const tick=t=>{const k=Math.min(1,(t-t0)/d),v=Math.round(to*(1-Math.pow(1-k,4)));el.textContent=fmt(v)+suf;if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}),{threshold:.6});
$$('[data-count]').forEach(el=>cio.observe(el));

// split bar
const sio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$('#split div').forEach(d=>d.style.width=d.dataset.w+'%');sio.disconnect()}}),{threshold:.5});
sio.observe($('#split'));

// lazy program videos
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src&&v.dataset.src){v.src=v.dataset.src}v.play().catch(()=>{})}else v.pause()}),{threshold:.25});
$$('.panel video').forEach(v=>vio.observe(v));

const heroSec=$('.hero'), heroMedia=$('#heroMedia'), heroInner=$('#heroInner'), heroReveal=$('#heroReveal');
const prog2=$('.programs'), track=$('#track'), dots=$$('#dots b');
const convoy=$('#convoy'), convoyImg=$('#convoyImg');
const para=$$('[data-parallax]'), rows=$$('.reel .row'), reel=$('.reel');
const wide=()=>innerWidth>860;
function sizePrograms(){ if(wide()){const extra=track.scrollWidth-innerWidth;prog2.style.height=(innerHeight+extra)+'px'}else prog2.style.height='auto' }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function frame(){
  const y=scrollY, H=innerHeight;
  prog.style.transform=`scaleX(${y/(document.documentElement.scrollHeight-H)})`;
  nav.classList.toggle('solid',y>40);
  if(reduce)return;
  // hero: video scales down & dims, copy lifts, then a line of text takes over
  const hp=clamp(y/(heroSec.offsetHeight-H),0,1);
  heroMedia.style.transform=`scale(${1+hp*.12})`;
  heroMedia.style.filter=`brightness(${1-hp*.55})`;
  heroInner.style.transform=`translateY(${-hp*120}px)`;
  heroInner.style.opacity=clamp(1-hp*2.2,0,1);
  heroReveal.style.opacity=clamp((hp-.45)*3,0,1);
  heroReveal.style.transform=`translateY(${(1-clamp((hp-.45)*3,0,1))*40}px)`;
  // programs horizontal
  if(wide()){
    const r=prog2.getBoundingClientRect(), total=prog2.offsetHeight-H, p=clamp(-r.top/total,0,1);
    const extra=track.scrollWidth-innerWidth;
    track.style.transform=`translateX(${-p*extra}px)`;
    dots.forEach((d,i)=>d.style.transform=`scaleX(${clamp(p*4-i,0,1)})`);
  }
  // convoy pan
  const cr=convoy.getBoundingClientRect(), cp=clamp(-cr.top/(convoy.offsetHeight-H),0,1);
  const iw=convoyImg.offsetWidth, over=Math.max(0,iw-innerWidth);
  convoyImg.style.transform=`translateX(${-cp*over}px) scale(${1.05-cp*.05})`;
  // parallax images
  para.forEach(el=>{const b=el.parentElement.getBoundingClientRect();if(b.bottom<-200||b.top>H+200)return;const c=(b.top+b.height/2-H/2);el.style.transform=`translateY(${c*+el.dataset.parallax}px)`});
  // reel rows
  const rr=reel.getBoundingClientRect();
  if(rr.bottom>0&&rr.top<H){const k=(H-rr.top)/(H+rr.height);rows.forEach(row=>{const dir=+row.dataset.dir;const over=row.scrollWidth-innerWidth;row.style.transform=`translateX(${dir<0?-k*over*.6:-(1-k)*over*.6}px)`})}
}
let ticking=false;
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{frame();ticking=false})}},{passive:true});
addEventListener('resize',()=>{sizePrograms();frame()});
addEventListener('load',()=>{sizePrograms();frame()});
sizePrograms();frame();
})();
