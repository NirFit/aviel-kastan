'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=$('#hero'),cvs=$('#gl'),hour=$('#hour');
/* hero: aluminium louvres over a day/night pair, drawn in one shader */
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;uniform sampler2D D,N;uniform vec2 R,I;uniform float O,T,S,M;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 cover(vec2 u){float r=R.x/R.y,i=I.x/I.y;vec2 s=r>i?vec2(1.,i/r):vec2(r/i,1.);return (u-.5)*s+.5;}
vec3 scene(vec2 u){vec2 q=cover((u-.5)/(1.+.05*(1.-O))+.5);vec3 d=texture2D(D,q).rgb,n=texture2D(N,q).rgb;
 float l=dot(n,vec3(.35,.5,.15)),t=smoothstep(0.,1.,clamp(T*1.7-(1.-l)*.7,0.,1.));
 vec3 c=mix(d,n,t);float k=T*(1.-T)*4.;c*=mix(vec3(1.),vec3(1.06,.9,.86),k*.55);return c;}
void main(){vec2 u=gl_FragCoord.xy/R;u.y=1.-u.y;
 float y=u.y*S,c=floor(y),f=fract(y)-.5;
 float o=clamp(O*1.35-.35*(c/S),0.,1.);float a=o*1.5708,w=.515*cos(a);
 vec3 col=scene(u);
 if(o<.999&&abs(f)<w){float s=f/max(w,.001);
  float lit=mix(.5,1.,smoothstep(1.,-1.,s));
  float spec=pow(max(0.,1.-abs(s+.42-.9*o)*1.5),5.);
  float sweep=exp(-pow((u.x-.5-.35*sin(M*.8+c*.05))*2.1,2.));
  vec3 base=mix(vec3(.063,.106,.153),vec3(.15,.215,.275),lit*.62);
  base+=vec3(.5,.6,.68)*spec*(.10+.34*sweep);
  base+=scene(vec2(u.x,clamp(u.y+.1*o,0.,1.)))*.34*o*smoothstep(-1.,1.,s);
  base+=(h(vec2(floor(gl_FragCoord.y),floor(gl_FragCoord.x*.02)))-.5)*.012;
  base*=1.-.55*smoothstep(.82,1.,abs(s))*(1.-o);
  col=base;
 }else if(o<.999){col*=mix(.55,1.,o);}
 gl_FragColor=vec4(col,1.);}`;
let gl,U={},ready=false,open=0,T=0,need=true;
const wide=innerWidth/innerHeight>.95,src=wide?['img/w_day.webp','img/w_night.webp']:['img/p_day.webp','img/p_night.webp'];
$('.fall').src=src[0];
function shader(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
async function setup(){
  gl=cvs.getContext('webgl',{antialias:false,alpha:false});if(!gl)throw Error('no webgl');
  const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VS));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'p');const at=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  'DNRIOTSM'.split('').forEach(k=>U[k]=gl.getUniformLocation(p,k));
  const im=await Promise.all(src.map(s=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=s})));
  im.forEach((i,k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b))});
  gl.uniform1i(U.D,0);gl.uniform1i(U.N,1);gl.uniform2f(U.I,im[0].naturalWidth,im[0].naturalHeight);size();ready=true}
function size(){const d=Math.min(devicePixelRatio||1,2),w=Math.round(cvs.clientWidth*d),h=Math.round(cvs.clientHeight*d);if(gl&&(cvs.width!==w||cvs.height!==h)){cvs.width=w;cvs.height=h;gl.viewport(0,0,w,h)}need=true}
function draw(o,m){gl.uniform2f(U.R,cvs.width,cvs.height);gl.uniform1f(U.O,o);gl.uniform1f(U.T,T);gl.uniform1f(U.S,Math.round(cvs.clientHeight/44));gl.uniform1f(U.M,m);gl.drawArrays(gl.TRIANGLES,0,3)}
function setHour(v){T=clamp(v);const m=1050+Math.round(T*36)*5,t=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if($('#out').textContent!==t){$('#out').textContent=t;hour.setAttribute('aria-valuetext',t)}need=true}
let mine=false,t0=0;hour.addEventListener('input',()=>{mine=true;setHour(hour.value/100)});
function frame(now){
  const r=hero.getBoundingClientRect(),q=clamp(-r.top/(r.height-innerHeight)),shut=ease(clamp((q-.04)/.5));
  if(r.bottom>0){
    if(open<1){open=calm?1:clamp((now-t0-1350)/2500);need=true;if(now-t0>1300||calm)$('#intro').classList.remove('on');if(open>.55)hero.classList.remove('wait')}
    else if(!mine&&!calm&&q<.04&&T<.82){const k=clamp((now-t0-4700)/7000);if(k>0){setHour(ease(k)*.83);hour.value=T*100}}
    const o=ease(open)*(1-shut);
    if(need||q!==frame.q||(shut>.3)){draw(o,shut*3+now/2600);need=false;frame.q=q}
    const f=clamp(1-q/.2);$('#words').style.opacity=q>0?f:'';$('#clock').style.opacity=q>0?f:'';$('#clock').style.visibility=f<=0?'hidden':'visible';$('.veil').style.opacity=1-shut;
    const g=clamp((q-.5)/.16);$('#proof').style.opacity=g;$('#proof').style.visibility=g>0?'visible':'hidden';
  }
  requestAnimationFrame(frame)}
hero.classList.add('wait');$('#intro').classList.add('on');
setup().then(()=>{t0=performance.now();requestAnimationFrame(frame)}).catch(()=>{cvs.hidden=true;cvs.style.display='none';hero.classList.remove('wait');$('#intro').classList.remove('on');hero.style.height='100svh';$('#clock').style.display='none'});
addEventListener('resize',size);
cvs.addEventListener('webglcontextlost',()=>{cvs.style.display='none'});

/* photographs */
const W=[['037','a','חזית זכוכית עם צלונים, בין הבית לגינה'],['032','b n','צלונים לאורך הבריכה'],['064','c m','פרגולה עם פסי תאורה'],['035','d','צלונים בפינת אוכל'],['063','e','פרגולה בגוון עץ, משולבת בתאורה'],['075','f m','פרגולה מעל דק, בלילה'],['073','h n','שלבים מעל פטיו']];
const sz={'032':[605,900],'064':[675,900]},lb=$('#lb');
W.forEach(([n,c,t])=>{const[w,h]=sz[n]||[900,675],f=document.createElement('figure');f.className=c;f.innerHTML=`<button type="button" aria-label="להגדיל: ${t}"><img src="img/${n}s.webp" srcset="img/${n}s.webp ${w}w, img/${n}.webp ${n==='032'?688:n==='063'?1440:n==='064'?1200:1600}w" sizes="(min-width:900px) 62vw, 100vw" width="${w}" height="${h}" alt="${t}" loading="lazy"></button><figcaption>${t}</figcaption>`;f.firstChild.onclick=()=>{const i=lb.querySelector('img');i.src=`img/${n}.webp`;i.alt=t;lb.showModal()};$('#spread').append(f)});
lb.onclick=e=>{if(e.target.tagName!=='IMG')lb.close()};

/* pergola scrub */
const sec=$('#pergola'),cv=$('#cv'),cx=cv.getContext('2d'),nv=$('#nv'),bp=$$('#bp path'),li=$$('#steps li'),parts=[['s1',1],['s2',14],['s3',18],['s4',18],['s6',14],['s7',22]],F=[],st=[];
parts.forEach(([n,c])=>{st.push(F.length);for(let i=1;i<=c;i++)F.push({u:`frames/${n}_${String(i).padStart(2,'0')}.webp`})});
let drawn=-1,step=-1;
function load(i){const o=F[i];if(!o||o.im)return;o.im=new Image();o.im.onload=()=>{o.ok=1;scrub()};o.im.src=o.u}
function scrub(){const r=sec.getBoundingClientRect(),q=clamp(-r.top/(r.height-innerHeight)),x=q*7,s=Math.min(6,x|0),u=clamp((x-s)/.84);
  let j=s>=6?F.length-1:st[s]+Math.round(u*(parts[s][1]-1));while(j>0&&!F[j].ok)j--;if(F[j].ok&&j!==drawn){cx.drawImage(F[j].im,0,0,cv.width,cv.height);drawn=j}
  $('#bp').style.opacity=s?0:1;if(!s)bp.forEach((b,k)=>b.style.strokeDashoffset=1-clamp(u*1.6-k*.5+.1));$('#bar').style.transform=`scaleX(${q})`;
  if(s!==step){step=s;li.forEach((e,k)=>e.classList.toggle('on',k===s));nv.classList.toggle('on',s===6);$('#sim').textContent=s===6?'צילום אמיתי מהפרויקט':'הדמיה';s===6?nv.play().catch(()=>{}):nv.pause()}}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();nv.preload='auto';for(const s of[8,4,2,1])for(let i=0;i<F.length;i+=s)load(i)}},{rootMargin:'1400px'}).observe(sec);
let tk=0;const onS=()=>{tk=0;scrub();$('#top').classList.toggle('solid',scrollY>innerHeight*1.55);const c=$('#contact').getBoundingClientRect().top<innerHeight*.75;$('#dock').style.transform=c||scrollY<innerHeight*1.2?'translateY(110%)':''};
addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(onS)},{passive:true});onS();

/* services */
const V=[['תריסי גלילה','ייצור והתקנה של תריסי גלילה, למרפסת, לחלון או לחניון.','090','תריסי גלילה במרפסת מול שקיעה'],['צלונים נאספים','שלבים שמטים לפי השמש, ונאספים כשרוצים את כל הנוף.','042','צלונים בחזית של בית'],['חלונות אלומיניום','כל סוגי החלונות, עם זכוכית ורשתות.','101','מרפסת סגורה בחלונות אלומיניום'],['פרגולות','פרגולות אלומיניום, גם חשמליות, עם תאורה משולבת.','073','פרגולת שלבים מעל פטיו'],['סגירות מרפסת','חדר נוסף שאפשר לשבת בו גם בחורף.','065','חדר סגור בזכוכית בגינה, בלילה'],['תיקון ושירות','תריסים, צלונים, חלונות, רשתות ומערכות שליטה חכמות.','017','התקנה של צלון בגובה']];
V.forEach(([t,d,n,a],i)=>{const e=document.createElement('div');e.className='it';e.innerHTML=`<button type="button" aria-expanded="false">${t}</button><div><p>${d}</p><img src="img/${n}s.webp" alt="${a}" loading="lazy" width="900" height="675"></div>`;const b=e.firstChild;b.onclick=()=>pick(i);b.onpointerenter=v=>{if(v.pointerType==='mouse')pick(i)};$('#list').append(e);const m=new Image();m.loading='lazy';m.alt='';m.src=`img/${n}.webp`;if(matchMedia('(min-width:900px)').matches)$('#pic').append(m)});
function pick(k){$$('.it').forEach((e,i)=>{e.classList.toggle('on',i===k);e.firstChild.setAttribute('aria-expanded',i===k)});$$('#pic img').forEach((e,i)=>e.classList.toggle('on',i===k))}pick(0);

$('#f').addEventListener('submit',e=>{e.preventDefault();const c=$('#city').value.trim();open_('https://wa.me/972523170011?text='+encodeURIComponent(`שלום אביאל, אשמח לפגישה בנושא ${$('#what').value}${c?` בעיר ${c}`:''}.`))});
function open_(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.click()}
