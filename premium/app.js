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
let sq=0,pn=0;
function frame(now){const dt=Math.min(.05,(now-pn)/1000);pn=now;
  const r=hero.getBoundingClientRect(),qt=clamp(-r.top/(r.height-innerHeight)),q=calm||Math.abs(qt-sq)<.0004?qt:sq+(qt-sq)*(1-Math.exp(-dt*11)),shut=ease(clamp((q-.04)/.5));
  sq=q;if(r.bottom>0){
    if(open<1){open=calm?1:clamp((now-t0-1350)/2500);need=true;if(now-t0>1300||calm)$('#intro').classList.remove('on');if(open>.55){hero.classList.remove('wait');$('#top').classList.remove('quiet')}}
    else if(!mine&&!calm&&q<.04&&T<.82){const k=clamp((now-t0-4700)/7000);if(k>0){setHour(ease(k)*.83);hour.value=T*100}}
    const o=ease(open)*(1-shut);
    if(need||q!==frame.q||(shut>.3)){draw(o,shut*3+now/2600);need=false;frame.q=q}
    const f=clamp(1-q/.2);$('#words').style.opacity=q>0?f:'';$('#clock').style.opacity=q>0?f:'';$('#clock').style.visibility=f<=0?'hidden':'visible';$('.veil').style.opacity=1-shut;
    const g=clamp((q-.5)/.16);$('#proof').style.opacity=g;$('#proof').style.visibility=g>0?'visible':'hidden';
  }
  requestAnimationFrame(frame)}
hero.classList.add('wait');$('#top').classList.add('quiet');$('#intro').classList.add('on');
setup().then(()=>{t0=performance.now();requestAnimationFrame(frame)}).catch(()=>{$('#top').classList.remove('quiet');cvs.hidden=true;cvs.style.display='none';hero.classList.remove('wait');$('#intro').classList.remove('on');hero.style.height='100svh';$('#clock').style.display='none'});
addEventListener('resize',size);
cvs.addEventListener('webglcontextlost',()=>{cvs.style.display='none'});

/* photographs */
const W=[['037','a','חזית זכוכית עם צלונים, בין הבית לגינה'],['032','b n','צלונים לאורך הבריכה'],['064','c m','פרגולה עם פסי תאורה'],['035','d','צלונים בפינת אוכל'],['063','e','פרגולה בגוון עץ, משולבת בתאורה'],['075','f m','פרגולה מעל דק, בלילה'],['073','h n','שלבים מעל פטיו']];
const sz={'032':[605,900,688],'037':[1000,555,1600],'064':[1000,800,1200],'035':[1000,584,1600],'063':[1000,645,1440],'075':[1000,324,1440],'073':[1000,495,1600]},lb=$('#lb');
W.forEach(([n,c,t])=>{const[w,h,W2]=sz[n],f=document.createElement('figure');f.className=c;f.innerHTML=`<button type="button" aria-label="להגדיל: ${t}"><img src="img/${n}s.webp" srcset="img/${n}s.webp ${w}w, img/${n}.webp ${W2}w" sizes="(min-width:900px) 62vw, 100vw" width="${w}" height="${h}" alt="${t}" loading="lazy"></button><figcaption>${t}</figcaption>`;f.firstChild.onclick=()=>{const i=lb.querySelector('img');i.src=`img/${n}.webp`;i.alt=t;lb.showModal()};$('#spread').append(f)});
lb.onclick=e=>{if(e.target.tagName!=='IMG')lb.close()};

/* louvre designer: slats, light on the floor and room light all follow one tilt value */
const RF=`precision highp float;uniform sampler2D A,B;uniform vec2 R,I,F;uniform vec4 W,P,Q;uniform vec3 C;uniform float O,L,S,G;
vec2 cover(vec2 u){float r=R.x/R.y,i=I.x/I.y;vec2 s=r>i?vec2(1.,i/r):vec2(r/i,1.);vec2 c=clamp(F,s*.5,1.-s*.5);return (u-.5)*s+c;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f);}
void main(){vec2 u=gl_FragCoord.xy/R;u.y=1.-u.y;vec2 q=cover(u);vec2 px=vec2(dFdx(q.x),dFdy(q.y));px=abs(px);
 vec3 on=texture2D(A,q).rgb,off=texture2D(B,q).rgb;
 float a=O*1.5708,cov=.5*(cos(a)*.97+.06),tr=clamp(1.-2.*cov,0.,1.),light=mix(1.,tr,L);
 vec3 tint=mix(vec3(1.),.86+C*.3,L*(1.-light)*.6);vec3 room=mix(off*.8,on,pow(light,.7))*tint;
 if(q.y>P.x-.02&&q.y<Q.x+.03){
  float k=(q.y-P.x)/(Q.x-P.x),xa=mix(P.y,Q.y,k),xb=mix(P.z,Q.z,k),w0=P.z-P.y,w1=Q.z-Q.y,H=P.x-w0*(Q.x-P.x)/(w1-w0);
  float v=(1./(P.x-H)-1./(q.y-H))/(1./(P.x-H)-1./(Q.x-H));
  float e=.006+.012*k,ins=smoothstep(xa-e,xa+e,q.x)*smoothstep(xb+e,xb-e,q.x)*smoothstep(-.03,.03,k)*smoothstep(1.04,.97,k);
  vec3 amb=mix(off*.8,off*vec3(1.5,1.36,1.16),light)*tint;
  float sv=v*S,f=abs(fract(sv)-.5),b=.07+.2*v;b=max(b,abs(dFdy(sv))*.9);
  float st=smoothstep(cov-b,cov+b,f)*smoothstep(0.,.1,tr);st=mix(st,tr,smoothstep(.35,.8,abs(dFdy(sv))));
  float lit=mix(1.,st,smoothstep((1.-L)*1.08-.07,(1.-L)*1.08-.03,v)*step(.001,L));
  room=mix(room,mix(amb,on,lit),ins);}
 vec2 w=(q-W.xy)/(W.zw-W.xy);
 if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){
  vec3 view=on*mix(1.,1.06,L);vec3 c=view;float top=.035,ly=(w.y-top)/(1.-top);
  float amt=.40+.42*light;
  vec3 mat=C;if(G>.5){mat*=.8+.34*n1(w.x*9.+n1(w.x*60.+floor(ly*S)*7.)*1.6+floor(ly*S)*3.7);}
  if(ly>0.&&ly<L){float sy=ly*S,id=floor(sy),f=fract(sy)-.5,aa=max(abs(dFdy(q.y))/(W.w-W.y)*S,.001);
   float m=smoothstep(cov+aa,cov-aa,abs(f)),s=f/cov;
   float sh=mix(.72,1.12,smoothstep(1.,-1.,s));sh+=.22*pow(max(0.,1.-abs(s+.35)*1.6),3.);
   vec3 sl=mat*(amt*sh+.05)*mix(vec3(.86,.94,1.05),vec3(1.05,1.,.93),light);
   sl+=vec3(1.,.78,.5)*.55*O*(1.-O)*4.*smoothstep(-.55,-1.,s)*(.45+.55*mat);
   sl*=1.-.35*smoothstep(.75,1.,s)*(1.-O);
   c=mix(c*mix(.8,1.,O),sl,m);
   float cord=min(min(abs(w.x-.12),abs(w.x-.5)),abs(w.x-.88))*(W.z-W.x)/max(px.x,.00001);c=mix(c,mat*.45,(1.-smoothstep(.6,1.5,cord))*.7);}
  float rail=abs(ly-L-.008);if(L>.002&&rail<.011)c=mat*(amt+.1)*(1.15-.5*smoothstep(-.011,.011,ly-L-.008));
  if(w.y<top)c=mat*(amt*.9+.05)*(1.1-.45*w.y/top);
  c*=1.-.25*smoothstep(.012,0.,w.x)-.25*smoothstep(.988,1.,w.x);
  room=c;}
 gl_FragColor=vec4(room,1.);}`;
const FIN=[['לבן','.93,.92,.90','#EDEBE6'],['אבן','.72,.66,.57','#B9AB94'],['ברונזה','.36,.26,.19','#5E4432'],['אנתרציט','.19,.205,.225','#33373C'],['גוון עץ','.60,.37,.20','#9A6238']];
(function(){const c=$('#rc'),tilt=$('#tilt'),lift=$('#lift'),box=$('.room'),w2=innerWidth>=900,k=w2?'rw':'rp';let g,u={},fin=2,O=0,Ot=0,L=1,Lt=1,col=FIN[2][1].split(',').map(Number),raf=0,last=0,used=false;
  $('.room img').src=`img/${k}_on.webp`;
  const word=v=>v<.06?'סגור':v<.35?'סדק של אור':v<.7?'חצי פתוח':v<.96?'כמעט פתוח':'פתוח';
  FIN.forEach(([t,,h],i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.innerHTML=`<i style="--c:${h}"></i>${t}`;b.onclick=()=>set(i);b.onkeydown=e=>{const d={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();set((i+d+FIN.length)%FIN.length);$('#fin').children[fin].focus()}};$('#fin').append(b)});
  function set(i){fin=i;[...$('#fin').children].forEach((b,j)=>{b.setAttribute('aria-checked',i===j);b.tabIndex=i===j?0:-1});go()}
  function lab(){const t=word(Ot);$('#tout').textContent=t;tilt.setAttribute('aria-valuetext',t)}
  tilt.oninput=()=>{used=true;Ot=tilt.value/100;if(Lt<1){Lt=1;lt()}lab();go()};
  const lt=()=>{lift.textContent=Lt<1?'להוריד את התריס':'להרים את התריס';lift.setAttribute('aria-pressed',Lt<1)};
  lift.onclick=()=>{used=true;Lt=Lt<1?1:.06;lt();go()};
  $('#pickit').onclick=()=>open_('https://wa.me/972523170011?text='+encodeURIComponent(`שלום אביאל, עיצבתי באתר צלון בגוון ${FIN[fin][0].replace('גוון ','')}. אשמח לשמוע פרטים ולקבל הצעת מחיר.`));
  function size(){const d=Math.min(devicePixelRatio||1,w2?1.6:2.5),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(g&&(c.width!==w||c.height!==h)){c.width=w;c.height=h;g.viewport(0,0,w,h)}}
  function go(){if(g&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
  function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;const e=1-Math.exp(-dt*6);O=calm?Ot:O+(Ot-O)*e;L=calm?Lt:L+clamp(Lt-L,-dt/1.5,dt/1.5);const T=FIN[fin][1].split(',').map(Number);let m=0;col=col.map((v,i)=>{const n=calm?T[i]:v+(T[i]-v)*e;m=Math.max(m,Math.abs(T[i]-n));return n});
    size();g.uniform2f(u.R,c.width,c.height);g.uniform3f(u.C,...col);g.uniform1f(u.O,O);g.uniform1f(u.L,L);g.uniform1f(u.G,fin===4?1:0);g.drawArrays(g.TRIANGLES,0,3);
    raf=Math.abs(Ot-O)>.001||Math.abs(Lt-L)>.0005||m>.002?requestAnimationFrame(tick):0}
  async function init(){g=c.getContext('webgl',{antialias:false,alpha:false});if(!g||!g.getExtension('OES_standard_derivatives')){g=null;throw Error('no webgl')}
    const mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},p=g.createProgram();
    g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,'#extension GL_OES_standard_derivatives:enable\n'+RF));g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const at=g.getAttribLocation(p,'p');g.enableVertexAttribArray(at);g.vertexAttribPointer(at,2,g.FLOAT,false,0,0);
    'ABRIFWPQCOLSG'.split('').forEach(n=>u[n]=g.getUniformLocation(p,n));
    const im=await Promise.all(['on','off'].map(s=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=`img/${k}_${s}.webp`})));
    im.forEach((i,j)=>{g.activeTexture(g.TEXTURE0+j);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(([a,b])=>g.texParameteri(g.TEXTURE_2D,a,b))});
    g.uniform1i(u.A,0);g.uniform1i(u.B,1);g.uniform2f(u.I,im[0].naturalWidth,im[0].naturalHeight);
    if(w2){g.uniform2f(u.F,.478,.5);g.uniform4f(u.W,.3355,.2335,.6648,.6475);g.uniform4f(u.P,.771,.300,.687,0);g.uniform4f(u.Q,.938,.140,.764,0);g.uniform1f(u.S,24)}
    else{g.uniform2f(u.F,.5,.508);g.uniform4f(u.W,.2738,.2085,.7262,.5872);g.uniform4f(u.P,.667,.283,.747,0);g.uniform4f(u.Q,.807,.054,.944,0);g.uniform1f(u.S,26)}
    go();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(!used)setTimeout(()=>{if(!used){Ot=.62;tilt.value=62;lab();go()}},500)}},{threshold:.55}).observe(box)}
  set(2);lab();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();init().catch(x=>{g=null;console.warn(x);c.style.display='none'})}},{rootMargin:'900px'}).observe(box);addEventListener('resize',go);c.addEventListener('webglcontextlost',()=>{c.style.display='none'})})();

/* pergola scrub */
const sec=$('#pergola'),cv=$('#cv'),cx=cv.getContext('2d'),nv=$('#nv'),bp=$$('#bp path'),li=$$('#steps li'),parts=[['s1',1],['s2',14],['s3',18],['s4',18],['s6',14],['s7',22]],F=[],st=[];
parts.forEach(([n,c])=>{st.push(F.length);for(let i=1;i<=c;i++)F.push({u:`frames/${n}_${String(i).padStart(2,'0')}.webp`})});
let drawn=-1,step=-1,ps=0,pr=0,pt=0;
function load(i){const o=F[i];if(!o||o.im)return;o.im=new Image();o.im.onload=()=>{o.ok=1;scrub()};o.im.src=o.u}
function scrub(now){const r=sec.getBoundingClientRect(),qt=clamp(-r.top/(r.height-innerHeight));
  if(calm||Math.abs(qt-ps)<.0006||Math.abs(qt-ps)>.3)ps=qt;else{const dt=now?Math.min(.05,(now-pt)/1000):.016;pt=now||performance.now();ps+=(qt-ps)*(1-Math.exp(-dt*10));if(!pr)pr=requestAnimationFrame(t=>{pr=0;scrub(t)})}
  const q=ps,x=q*7,s=Math.min(6,x|0),u=clamp((x-s)/.84);
  let j=s>=6?F.length-1:st[s]+Math.round(u*(parts[s][1]-1));while(j>0&&!F[j].ok)j--;if(F[j].ok&&j!==drawn){cx.drawImage(F[j].im,0,0,cv.width,cv.height);drawn=j}
  $('#bp').style.opacity=s?0:1;if(!s)bp.forEach((b,k)=>b.style.strokeDashoffset=1-clamp(u*1.6-k*.5+.1));$('#bar').style.transform=`scaleX(${q})`;
  if(s!==step){step=s;li.forEach((e,k)=>e.classList.toggle('on',k===s));nv.classList.toggle('on',s===6);$('#sim').textContent=s===6?'צילום אמיתי מהפרויקט':'הדמיה';s===6?nv.play().catch(()=>{}):nv.pause()}}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();nv.preload='auto';for(const s of[8,4,2,1])for(let i=0;i<F.length;i+=s)load(i)}},{rootMargin:'1400px'}).observe(sec);
let tk=0;const onS=()=>{tk=0;scrub();$('#top').classList.toggle('solid',scrollY>innerHeight*1.55);const m=$('#make').getBoundingClientRect(),c=$('#contact').getBoundingClientRect().top<innerHeight*.75||(m.top<innerHeight*.35&&m.bottom>innerHeight*.8);if(scrollY>innerHeight*1.7)$('#top').classList.remove('quiet');$('#dock').style.transform=c||scrollY<innerHeight*1.2?'translateY(110%)':''};
addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(onS)},{passive:true});onS();

/* services */
const V=[['תריסי גלילה','ייצור והתקנה של תריסי גלילה, למרפסת, לחלון או לחניון.','090','תריסי גלילה במרפסת מול שקיעה'],['צלונים נאספים','שלבים שמטים לפי השמש, ונאספים כשרוצים את כל הנוף.','042','צלונים בחזית של בית'],['חלונות אלומיניום','כל סוגי החלונות, עם זכוכית ורשתות.','101','מרפסת סגורה בחלונות אלומיניום'],['פרגולות','פרגולות אלומיניום, גם חשמליות, עם תאורה משולבת.','073','פרגולת שלבים מעל פטיו'],['סגירות מרפסת','חדר נוסף שאפשר לשבת בו גם בחורף.','065','חדר סגור בזכוכית בגינה, בלילה'],['תיקון ושירות','תריסים, צלונים, חלונות, רשתות ומערכות שליטה חכמות.','017','התקנה של צלון בגובה']];
V.forEach(([t,d,n,a],i)=>{const e=document.createElement('div');e.className='it';e.innerHTML=`<button type="button" aria-expanded="false">${t}</button><div><p>${d}</p><img src="img/${n}s.webp" alt="${a}" loading="lazy" width="900" height="675"></div>`;const b=e.firstChild;b.onclick=()=>pick(i);b.onpointerenter=v=>{if(v.pointerType==='mouse')pick(i)};$('#list').append(e);const m=new Image();m.loading='lazy';m.alt='';m.src=`img/${n}.webp`;if(matchMedia('(min-width:900px)').matches)$('#pic').append(m)});
function pick(k){$$('.it').forEach((e,i)=>{e.classList.toggle('on',i===k);e.firstChild.setAttribute('aria-expanded',i===k)});$$('#pic img').forEach((e,i)=>e.classList.toggle('on',i===k))}pick(0);

$('#f').addEventListener('submit',e=>{e.preventDefault();const c=$('#city').value.trim();open_('https://wa.me/972523170011?text='+encodeURIComponent(`שלום אביאל, אשמח לפגישה בנושא ${$('#what').value}${c?` בעיר ${c}`:''}.`))});
function open_(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.click()}
