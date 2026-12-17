'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* sound: synthesized, starts only after a tap */
let ac,soundOn=true;
function wake(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C()}if(ac&&ac.state==='suspended')ac.resume()}
function noise(dur,freq,vol){if(!ac||!soundOn||ac.state!=='running')return;const n=ac.sampleRate*dur|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.4;g.gain.value=vol;s.connect(f).connect(g).connect(ac.destination);s.start()}
const tick=()=>noise(.035,1500+Math.random()*900,.22),clunk=()=>{noise(.2,170,1.2);noise(.07,900,.5)};
$('#snd').onclick=e=>{soundOn=!soundOn;e.target.setAttribute('aria-pressed',soundOn);e.target.textContent='צלילים: '+(soundOn?'פועלים':'כבויים')};

/* hero shutter. p: 0 open, 1 closed */
const win=$('#win'),cur=$('#curtain'),grip=$('#grip'),strap=$('#strap'),say=$('#say'),jam=$('#jam'),done=$('#done'),hit=$('#hit');
let p=1,target=1,vel=0,raf=0,last=0,travel=0,jamAt=4.2,stuck=false,touched=false,slat=0,tilt=0;
const lines=[[.3,'evil','באתי לחמם לכם את הסלון'],[.72,'squash','רגע, מה קורה פה?'],[2,'sad','אפשר להיכנס?']];
function paint(){
  cur.style.transform=`translateY(${(p-1)*100}%) rotate(${tilt}deg)`;
  grip.style.top=p*(strap.clientHeight-grip.offsetHeight)+'px';
  grip.setAttribute('aria-valuenow',Math.round(p*100));grip.setAttribute('aria-valuetext',p<.05?'פתוח':p>.95?'סגור':Math.round(p*100)+'% סגור');
  const s=lines.find(l=>p<l[0]);$$('.sun').forEach(i=>i.classList.toggle('on',i.dataset.s===s[1]));
  const t=stuck||!done.hidden?'':s[2];if(say.textContent!==t)say.textContent=t;
}
function loop(t){
  const dt=Math.min(.032,(t-last)/1000||.016);last=t;const old=p;
  if(calm){p=target;vel=0}else{vel+=((target-p)*150-vel*21)*dt;p=p+vel*dt;if(p>1){p=1;if(vel>.6)clunk();vel=0}if(p<0){p=0;vel=0}}
  if(touched)travel+=Math.abs(p-old);
  const k=Math.floor(p*18);if(k!==slat){slat=k;tick()}
  if(travel>jamAt&&!stuck&&p>.3&&p<.6){stuck=true;target=p;vel=0;tilt=7;clunk();jam.hidden=false;done.hidden=true;win.classList.add('shake')}
  paint();
  if(Math.abs(target-p)>.0008||Math.abs(vel)>.002)raf=requestAnimationFrame(loop);else{p=target;paint();raf=0}
}
function go(v){if(stuck)return;target=clamp(v);if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
function touch(){wake();if(!touched){touched=true;$('#pull').hidden=true}if(!done.hidden&&!stuck)done.hidden=true}
let drag=null;
strap.addEventListener('pointerdown',e=>{touch();if(stuck){rattle();return}drag={y:e.clientY,p:target};strap.setPointerCapture(e.pointerId);
  if(e.target!==grip){const r=strap.getBoundingClientRect();go((e.clientY-r.top-33)/(r.height-66));drag.p=target}});
strap.addEventListener('pointermove',e=>{if(drag)go(drag.p+(e.clientY-drag.y)/(strap.clientHeight-grip.offsetHeight))});
['pointerup','pointercancel'].forEach(n=>strap.addEventListener(n,()=>drag=null));
grip.addEventListener('keydown',e=>{const d={ArrowDown:.1,ArrowUp:-.1,PageDown:.3,PageUp:-.3}[e.key];if(d){e.preventDefault();touch();go(target+d)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();touch();go(e.key==='End'?1:0)}});
win.addEventListener('click',e=>{if(e.target.closest('a,button,.jam,.done'))return;touch();stuck?rattle():go(target>.5?0:1)});
function rattle(){clunk();win.classList.remove('shake');void win.offsetWidth;win.classList.add('shake')}
$('#rescue').onclick=()=>{wake();jam.hidden=true;
  const end=()=>{stuck=false;tilt=0;travel=0;jamAt=14;done.hidden=false;clunk();go(.12);$('#done a').focus({preventScroll:true})};
  if(calm||!hit.animate){end();return}
  hit.animate([{opacity:1,transform:'translateY(-130%) rotate(-14deg)'},{opacity:1,transform:'translateY(0) rotate(0)',offset:.3,easing:'ease-out'},{opacity:1,transform:'translateY(6%) scale(1.1,.86)',offset:.38},{opacity:1,transform:'none',offset:.5},{opacity:1,transform:'none',offset:.8},{opacity:0,transform:'translateY(-120%)'}],{duration:1700,easing:'ease-in'});
  setTimeout(()=>{rattle();tilt=0;paint()},520);setTimeout(end,1500)};
paint();addEventListener('resize',paint);
setTimeout(()=>{if(!touched)go(.14)},calm?0:1000);

/* message builder */
const f=$('#f');
function msg(){const d=new FormData(f),c=$('#city').value.trim(),w=d.get('w'),a=d.get('a');
  const m=`היי אביאל, `+(a==='ייעוץ'?`אשמח לייעוץ בנושא ${w}`:a==='תיקון'?`צריך תיקון: ${w}`:`מעוניינים בהתקנה חדשה: ${w}`)+(c?`. אנחנו ב${c.replace(/^ב(?=-)/,'')}`:'')+'. מתי נוח לדבר?';
  $('#msg').textContent=m;$('#wa').href='https://wa.me/972523170011?text='+encodeURIComponent(m)}
f.addEventListener('input',msg);f.addEventListener('submit',e=>{e.preventDefault();$('#wa').focus()});msg();

/* real photo shutters */
const H=[[[26,277],[397,315],[388,481],[19,517]],[[481,316],[632,307],[622,527],[474,479]],[[638,303],[979,278],[966,641],[628,529]]],gar=$('#gar');
let g=0,gt=0,gr=0,gl=0,gs=0;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function gp(){let h='',r='';for(const[a,b,c,d]of H){const t=.04+g*.96,l=mix(a,d,t),q=mix(b,c,t);if(g<.995)h+=`M${l}L${q}L${c}L${d}Z`;r+=`M${l}L${q}`}$('#holes').setAttribute('d',h||'M0 0');$('#rails').setAttribute('d',r);$('#rails').style.opacity=g>.99?0:1;$('#floor').style.opacity=1-g}
function gloop(t){const dt=Math.min(.05,(t-gl)/1000);gl=t;g=calm?gt:g+Math.sign(gt-g)*Math.min(Math.abs(gt-g),dt/2.6);const k=g*26|0;if(k!==gs){gs=k;tick()}gp();if(g!==gt)gr=requestAnimationFrame(gloop);else{gr=0;if(g===1)clunk();$$('.remote button').forEach(b=>b.classList.remove('on'))}}
$$('.remote button').forEach(b=>b.onclick=()=>{wake();$$('.remote button').forEach(x=>x.classList.toggle('on',x===b&&b.dataset.g!=='s'));gt=b.dataset.g==='s'?g:+b.dataset.g;if(!gr){gl=performance.now();gr=requestAnimationFrame(gloop)}});
const mq=matchMedia('(max-width:899px)'),vb=()=>gar.setAttribute('viewBox',mq.matches?'440 130 570 590':'0 130 1010 590');mq.addEventListener('change',vb);vb();gp();

/* pergola scrub */
const sec=$('#pergola'),cv=$('#cv'),cx=cv.getContext('2d'),nv=$('#nv'),bp=$$('#bp path'),li=$$('#steps li');
const parts=[['s1',1],['s2',14],['s3',18],['s4',18],['s6',14],['s7',20]],F=[],start=[];
parts.forEach(([n,c])=>{start.push(F.length);for(let i=1;i<=c;i++)F.push({u:`frames/${n}_${String(i).padStart(2,'0')}.webp`})});
let loaded=false,drawn=-1,step=-1;
function load(i){const o=F[i];if(!o||o.im)return;o.im=new Image();o.im.onload=()=>{o.ok=1;scrub()};o.im.src=o.u}
function loadAll(){if(loaded)return;loaded=true;for(const s of[8,4,2,1])for(let i=0;i<F.length;i+=s)load(i);load(F.length-1)}
function scrub(){
  const r=sec.getBoundingClientRect(),q=clamp(-r.top/(r.height-innerHeight)),x=q*7,s=Math.min(6,Math.floor(x)),u=clamp((x-s)/.82);
  let i=s>=6?F.length-1:start[s]+Math.round(u*(parts[s][1]-1));
  let j=i;while(j>0&&!F[j].ok)j--;if(F[j].ok&&j!==drawn){cx.drawImage(F[j].im,0,0,cv.width,cv.height);drawn=j}
  $('#bp').style.opacity=s===0?1:0;if(s===0)bp.forEach((b,k)=>b.style.strokeDashoffset=1-clamp(u*2.2-k*.45+.15));
  if(s!==step){step=s;li.forEach((e,k)=>e.classList.toggle('on',k===s));nv.classList.toggle('on',s===6);$('#sim').style.visibility=s===6?'hidden':'visible';if(s===6)nv.play().catch(()=>{});else nv.pause()}
}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){loadAll();nv.preload='auto';o.disconnect()}},{rootMargin:'1200px'}).observe(sec);
let st=0;addEventListener('scroll',()=>{if(!st)st=requestAnimationFrame(()=>{st=0;scrub()})},{passive:true});scrub();

/* gallery */
const G=[['075','p','פרגולה מוארת בלילה',720,540],['042','t','צלונים בחזית זכוכית',720,540],['064','p','פרגולה עם פסי לד',540,720],['090','t','תריסי גלילה במרפסת בשקיעה',720,540],['065','s','חדר סגור בזכוכית בגינה',720,540],['032','t','צלונים ליד בריכה',484,720],['063','p','פרגולה בגוון עץ',720,540],['046','t','צלונים ביציאה לחצר',540,720],['101','s','מרפסת סגורה בחלונות',720,540],['073','p','פרגולת שלבים מעל פטיו',720,540],['037','t','חזית זכוכית עם צלונים',720,540],['017','t','הצוות בהתקנה',540,720],['085','t','תריסים כהים במרפסת',720,540]];
const grid=$('#grid'),lb=$('#lb');
G.forEach(([n,c,a,w,h])=>{const b=document.createElement('button');b.type='button';b.dataset.c=c;b.setAttribute('aria-label','להגדיל: '+a);b.innerHTML=`<img src="img/g${n}s.webp" alt="${a}" width="${w}" height="${h}" loading="lazy">`;b.onclick=()=>{const i=lb.querySelector('img');i.src=`img/g${n}.webp`;i.alt=a;lb.showModal()};grid.append(b)});
lb.onclick=e=>{if(e.target.tagName!=='IMG')lb.close()};
$$('.filt button').forEach(b=>b.onclick=()=>{$$('.filt button').forEach(x=>x.setAttribute('aria-pressed',x===b));[...grid.children].forEach(x=>x.hidden=b.dataset.f&&x.dataset.c!==b.dataset.f);scrub()});

/* song */
const jv=$('#jv');$('#play').onclick=()=>{jv.controls=true;jv.play().then(()=>$('#play').hidden=true).catch(()=>{})};
new IntersectionObserver(e=>{if(!e[0].isIntersecting)jv.pause()}).observe(jv);

/* opening hours, Israel time */
(function(){const P=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jerusalem',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),v=k=>P.find(x=>x.type===k).value,d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(v('weekday')),h=+v('hour')+v('minute')/60,c=d<5?20:d===5?12:0;
$('#open').textContent=h>=8&&h<c?`עונים עכשיו, עד ${c}:00`:(d===6||(d===5&&h>=12))?'סגור עכשיו. חוזרים ביום ראשון ב-08:00':h<8?'נפתח היום ב-08:00':'סגור עכשיו. חוזרים מחר ב-08:00'})();
