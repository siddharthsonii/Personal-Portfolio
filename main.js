/* Land mask: 144 x 72 cells of 2.5 degrees, one bit each. Source: Natural Earth via world-atlas. */
const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPCf//8HAAAAAAAAAAAAAAAAyPzz//8A4AAAAAADAAAAAACAlAnw//8AAAAAB4AfAAAAAADAAywA/P8AAABgAP4fAAEAAQIAPvYH+H8AAABguP//7x8A4P//K9wc+B8AgH+g1///////z////z98+AMC4L/8////////AP///684+AAB8P7///////9/wP///wMGcAAAfP7//////38fgAf+/wd+AAAAfP7//////wEBAAH4/x9+AABAKP//////f8ABAADw/3//AQCw+P///////8AAAADg////AwDA/////////wAAAADA//8vBwDA/////////wAAAADA//8/AACA/6/v////fwAAAADA//8PAACA1wf3////PwIAAADA//8HAADwYW/P////DwEAAACA//8DAADwQPnP//9/BAEAAACA//8DAAAAD+D/////yAAAAAAA/v8BAADgD8D/////IAAAAAAA+n8AAADwf9f/////AQAAAAAA/IMAAADw///3////AQAAAAAA8IEAAAD8/7/P////AAAAAAAA4AEAAAD8/79/+P9/AQAAAAAAwBEAAAD+/3//8OcHAAAAAAAAwBsYAAD8/39/4MMLAAAAAAAAAB4AAAD+//8e4IEHAQAAAAAAAHAAAAD+//8HwIAPAwAAAAAAAAAUAAD8//8JwIAGAAAAAAAAAID+AAD4//8PAIAABAAAAAAAAAD+AQDw/f8PAAEBAAAAAAAAAAD+DwAA8P8HAIBhAAAAAAAAAAD/DwAA8P8DAABzAAAAAAAAAAD/PwAA8P8BAABzMQAAAAAAAAD//wEA8P8AAAACwQMAAAAAAAD//wMA4P8AAAAEgAcAAAAAAAD//wMA4P8AAACABQEAAAAAAAD+/wEA4P8AAAAAAAAAAAAAAAD+/wAA4P8IAAAAMAAAAAAAAAD4/wAA4P8MAAAAfgIAAAAAAADw/wAA4D8MAAAA/gcAAAAAAADw/wAA4D8GAADA/w8AAAAAAADwPwAAwD8GAADg/w8AAAAAAADwHwAAwB8AAADg/x8AAAAAAAD4DwAAgB8AAADA/x8AAAAAAAD4DwAAgA8AAADA/x8AAAAAAAD4BwAAgAMAAADAwx8AAAAAAAD4AQAAAAAAAAAAAA8AAAAAAAD4AAAAAAAAAAAAAARAAAAAAAA8AAAAAAAAAAAAAAQgAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAMAQAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAABAAAAAAABgAAAiAAAAAAAAAAAgAAAAACD+j////x8AAAAAAAB8AACg////5/////8PAACAgP/9AAD+//////////8HAMD///8PAMD///////////8BgPz///8BcPz///////////8HAPz///8fAP7///////////8AAPj///////////////////8P////////////////////////////////////////////////';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- Content: edit these lists to update the site ---------- */
const gh = 'https://github.com/siddharthsonii/';
const projects = [
  {t:'Fooddesk', shape:'plate', d:'Allergen data and digital recipes in one place for healthcare professionals. Built at Cedcoss with a React front end, Redis caching and S3 storage, and designed for more than 10,000 concurrent users.', s:'React, Node.js, PHP, MySQL, AWS'},
  {t:'AI code generator', shape:'code', d:'Describe an app in a sentence. The agent writes the files, installs the dependencies and opens it running in your browser.', s:'Python, OpenAI', g:'AI-Code-Generator---AI-Agents'},
  {t:'Persona Bot', shape:'mask', d:'Ask a tech question and get the answer in the style of developer-educators Hitesh Choudhary or Piyush Garg.', s:'Python, Flask, OpenAI', g:'Persona-Bot-UI', live:'https://persona-bot-ui.onrender.com/'},
  {t:'Cloud storage', shape:'bucket', d:'An API to upload, organise and share files on S3, with JWT sign-in, permissions and unit tests.', s:'Node.js, Express, AWS S3', g:'Amazon-S3-Simple-Cloud-Storage'},
  {t:'Real-time chat', shape:'chat', d:'Rooms and private messages that arrive the moment they are sent.', s:'React, Node.js, Socket.IO', g:'Real-Time-Chat-Application'},
  {t:'News aggregator', shape:'news', d:'Pick your topics and sources once. The API gathers matching stories from several news services.', s:'Node.js, Express', g:'News-Aggregator-API'},
];
const kit = {Languages:['JavaScript','TypeScript','PHP','HTML','CSS'], Frameworks:['Node.js','React','Express','CodeIgniter 3'], Data:['MySQL','PostgreSQL','MongoDB','Redis','Elasticsearch','Kafka'], Cloud:['AWS EC2','Lambda','S3','RDS','Docker','CI/CD','Linux'], Design:['REST APIs','GraphQL','Microservices'], Testing:['Mocha','Chai','Postman']};

$('#work').innerHTML = projects.map(p => `<section class="job" data-shape="${p.shape}"><h2>${p.t.replace(/\S+-\S+/,'<span class="nb">$&</span>')}</h2><p>${p.d}</p><p class="with">${p.s}</p>${p.g?`<p class="acts">${p.live?`<a class="btn" href="${p.live}" aria-label="${p.t}, live site">Live site</a>`:''}<a class="btn line-btn" href="${gh+p.g}" aria-label="${p.t}, code on GitHub">Code</a></p>`:''}</section>`).join('');
$('#kit').innerHTML = Object.entries(kit).map(([k,v]) => `<div><dt>${k}</dt><dd>${v.map(x=>`<span>${x}</span>`).join('')}</dd></div>`).join('');
$('#say').innerHTML = $('#say').textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ');

/* ---------- Name: letters widen near the pointer, the line keeps its length ---------- */
const lines = $$('.line').map(el => { const s = el.textContent; el.innerHTML = [...s].map(c=>`<i>${c}</i>`).join(''); return {el, ls:[...el.children], w:[...s].map(()=>1), mid:[]}; });
const mouse = {x:-1e4, y:-1e4, nx:0, ny:0};
let base = 100;
const setW = (i,v) => i.style.fontStretch = v.toFixed(1)+'%';
const fit = () => {
  base = innerWidth < 760 ? 68 : 96;
  for (const l of lines) { l.el.style.fontSize = '100px'; l.ls.forEach(i=>setW(i,base)); }
  const sum = lines[0].ls.reduce((a,i)=>a+i.getBoundingClientRect().width,0);
  const size = Math.min(100*lines[0].el.clientWidth/sum*.975, innerHeight*.34);
  for (const l of lines) { l.el.style.fontSize = size+'px'; l.mid = l.ls.map(i=>{const r=i.getBoundingClientRect();return [r.left+r.width/2, r.top+scrollY+r.height/2, r.width*1.6];}); }
};
const stretch = t => {
  for (const l of lines) {
    const aim = l.mid.map(([x,y,s],i) => { const d = Math.hypot(x-mouse.x,(y-mouse.y-scrollY)*.6)/s; return .74+1.1*Math.exp(-d*d)+.3*Math.max(0,Math.sin(t*.9-i*.62)); });
    const k = l.ls.length/aim.reduce((a,b)=>a+b,0);
    l.ls.forEach((e,i)=>{ l.w[i] += (aim[i]*k-l.w[i])*.09; setW(e,Math.min(150,Math.max(50,base*l.w[i]))); });
  }
};

/* ---------- Particle shapes: every shape returns N points of [x, y, z, hot] ---------- */
const N = innerWidth < 760 ? 9000 : 17000, TAU = Math.PI*2, rand = Math.random;
const fill = f => { const a = new Float32Array(N*4); for (let i=0;i<N;i++) a.set(f(i),i*4); return a; };
const bits = Uint8Array.from(atob(LAND),c=>c.charCodeAt(0));
const land = (la,lo) => { const r = Math.min(71,(90-la)/2.5|0), c = Math.min(143,(lo+180)/2.5|0), i = r*144+c; return bits[i>>3]>>(i&7)&1; };
const ll = (la,lo,r=1) => { const a = la*Math.PI/180, b = (lo-78)*Math.PI/180; return [r*Math.cos(a)*Math.sin(b), r*Math.sin(a), r*Math.cos(a)*Math.cos(b)]; };
const home = [12.97,77.59], cities = [[25.45,78.57],[51.5,-.1],[1.35,103.8],[25.2,55.3],[35.7,139.7],[-33.9,151.2],[-1.3,36.8],[40.7,-74]];
const globe = () => { const spots = []; for (let la=-88;la<88;la+=1.25) { const n = Math.max(1,Math.round(288*Math.cos(la*Math.PI/180))); for (let k=0;k<n;k++) { const lo = -180+360*k/n; if (land(la,lo)) spots.push([la,lo]); } }
  return fill(i => {
    if (i < N*.09) { const c = cities[i%cities.length], A = ll(...home), B = ll(...c), t = rand(), v = A.map((a,j)=>a+(B[j]-a)*t), h = Math.hypot(...v), far = Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]), r = 1.01+Math.sin(t*Math.PI)*far*.2; return [...v.map(x=>x/h*r),1]; }
    if (i < N*.17) { const y = 1-2*rand(), a = rand()*TAU, s = Math.sqrt(1-y*y); return [s*Math.sin(a),y,s*Math.cos(a),0]; }
    return [...ll(...spots[rand()*spots.length|0]),0]; }); };
/* Flat drawings: white = body, red = highlight. Points get depth so they read as solid. */
const drawn = (paint,w=400,h=400,depth=.13) => { const c = document.createElement('canvas'); c.width=w; c.height=h; const g = c.getContext('2d',{willReadFrequently:true}); g.fillStyle=g.strokeStyle='#fff'; g.lineCap=g.lineJoin='round'; paint(g);
  const d = g.getImageData(0,0,w,h).data, px = []; for (let y=0;y<h;y++) for (let x=0;x<w;x++) { const i=(y*w+x)*4; if (d[i+3]>128) px.push([x,y,d[i+1]<128?1:0]); }
  if (!px.length) px.push([w/2,h/2,0]);
  const m = Math.max(w,h)/2;
  return fill(()=>{ const p = px[rand()*px.length|0], q = rand(); return [(p[0]+rand()-w/2)/m, (h/2-p[1]-rand())/m, q<.42?depth:q<.84?-depth:(rand()*2-1)*depth, p[2]]; }); };
const hot = g => g.fillStyle=g.strokeStyle='#f00', white = g => g.fillStyle=g.strokeStyle='#fff';
const cut = (g,f) => { g.globalCompositeOperation='destination-out'; f(); g.globalCompositeOperation='source-over'; };
const bubble = (g,x,y,w,h,tail) => { g.beginPath(); g.roundRect(x,y,w,h,40); g.fill(); g.beginPath(); g.moveTo(tail,y+h-6); g.lineTo(tail+(tail<200?-22:22),y+h+48); g.lineTo(tail+(tail<200?56:-56),y+h-6); g.fill(); };
const make = {
  cloud:()=>fill(()=>{const r=2.2+rand()*2,y=1-2*rand(),a=rand()*TAU,s=Math.sqrt(1-y*y);return [r*s*Math.sin(a),r*y,r*s*Math.cos(a),rand()<.09?1:0];}),
  globe,
  plate:()=>drawn(g=>{ g.lineWidth=17; g.beginPath(); g.arc(200,200,112,0,TAU); g.stroke(); g.lineWidth=5; g.beginPath(); g.arc(200,200,82,0,TAU); g.stroke();
    hot(g); g.beginPath(); g.moveTo(158,246); g.bezierCurveTo(140,170,196,142,250,150); g.bezierCurveTo(256,214,222,256,158,246); g.fill(); cut(g,()=>{g.lineWidth=6;g.beginPath();g.moveTo(150,256);g.quadraticCurveTo(190,214,226,176);g.stroke();}); white(g);
    g.lineWidth=11; for (const x of [18,38,58]) { g.beginPath(); g.moveTo(x,96); g.lineTo(x,152); g.stroke(); } g.beginPath(); g.arc(38,152,20,0,Math.PI); g.stroke(); g.lineWidth=15; g.beginPath(); g.moveTo(38,176); g.lineTo(38,306); g.stroke();
    g.beginPath(); g.moveTo(356,92); g.quadraticCurveTo(394,130,386,214); g.lineTo(356,214); g.fill(); g.beginPath(); g.moveTo(364,214); g.lineTo(364,306); g.stroke(); }),
  code:()=>drawn(g=>{ g.lineWidth=36; g.beginPath(); g.moveTo(112,108); g.lineTo(24,200); g.lineTo(112,292); g.moveTo(288,108); g.lineTo(376,200); g.lineTo(288,292); g.stroke(); hot(g); g.beginPath(); g.moveTo(234,72); g.lineTo(166,328); g.stroke(); },400,400,.17),
  mask:()=>{ const a = drawn(g=>{ g.beginPath(); g.moveTo(64,64); g.quadraticCurveTo(200,104,336,64); g.bezierCurveTo(356,230,300,350,200,376); g.bezierCurveTo(100,350,44,230,64,64); g.fill(); cut(g,()=>{ g.lineWidth=22; g.beginPath(); g.arc(138,186,32,Math.PI*1.1,Math.PI*1.9); g.stroke(); g.beginPath(); g.arc(262,186,32,Math.PI*1.1,Math.PI*1.9); g.stroke(); g.beginPath(); g.moveTo(116,234); g.quadraticCurveTo(200,264,284,234); g.quadraticCurveTo(268,326,200,330); g.quadraticCurveTo(132,326,116,234); g.fill(); }); hot(g); g.beginPath(); g.moveTo(134,252); g.quadraticCurveTo(200,274,266,252); g.quadraticCurveTo(248,310,200,313); g.quadraticCurveTo(152,310,134,252); g.fill(); },400,400,.05); for (let i=0;i<N;i++) a[i*4+2] += .42-.62*a[i*4]**2-.18*a[i*4+1]**2; return a; },
  bucket:()=>fill(i=>{ const u = i/N, a = rand()*TAU, wall = y => .52+.2*(y+.8)/1.15;
    if (u<.56) { const y = -.8+rand()*1.15, r = wall(y); return [r*Math.sin(a),y,r*Math.cos(a),0]; }
    if (u<.7) { const r = .74+rand()*.05; return [r*Math.sin(a),.35+rand()*.05,r*Math.cos(a),0]; }
    if (u<.76) { const r = .52*Math.sqrt(rand()); return [r*Math.sin(a),-.8,r*Math.cos(a),0]; }
    if (u<.85) { const b = rand()*Math.PI, j = .025; return [.76*Math.cos(b)+(rand()-.5)*j, .37+.62*Math.sin(b)+(rand()-.5)*j, (rand()-.5)*j*2, 0]; }
    const k = i%3, x = (rand()-.5)*.34, y = (rand()-.5)*.44, t = [-.28,.12,-.18][k]; if (x>.07&&y>.12) return [[-.27,.05,.32][k],[.34,.56,.3][k],0,1]; return [[-.27,.05,.32][k]+x*Math.cos(t)-y*Math.sin(t), [.34,.56,.3][k]+x*Math.sin(t)+y*Math.cos(t), [.1,-.12,.08][k]+(rand()-.5)*.03, 1]; }),
  chat:()=>drawn(g=>{ bubble(g,14,46,250,138,66); cut(g,()=>{ for (const x of [84,139,194]) { g.beginPath(); g.arc(x,115,15,0,TAU); g.fill(); } }); hot(g); bubble(g,166,212,220,116,336); cut(g,()=>{ g.lineWidth=14; for (const [y,e] of [[252,350],[288,300]]) { g.beginPath(); g.moveTo(204,y); g.lineTo(e,y); g.stroke(); } }); },400,400,.045),
  news:()=>drawn(g=>{ g.beginPath(); g.roundRect(44,40,276,320,14); g.fill(); g.beginPath(); g.roundRect(332,104,40,256,12); g.fill(); cut(g,()=>{ g.fillRect(72,70,220,40); for (let y=140;y<334;y+=27) g.fillRect(y<250?198:72,y,y<250?94:220,11); g.fillRect(72,136,108,98); }); hot(g); g.fillRect(80,144,92,82); g.fillRect(80,78,204,24); },400,400,.04),
  namaste:()=>drawn(g=>{ g.font='800 190px Mukta, "Noto Sans Devanagari", sans-serif'; g.textAlign='center'; g.textBaseline='middle'; const w = g.measureText('नमस्ते').width; g.font=`800 ${190*Math.min(1.6,560/w)}px Mukta, "Noto Sans Devanagari", sans-serif`; g.fillText('नमस्ते',300,160); },600,320,.025),
};
make.orbit = () => shapes.globe;

/* Where each shape sits: x, y (-1 to 1), size, and spin (1) or sway (0). Wide, then narrow. */
const spot = {
  cloud:[[.42,-.25,.7,1],[0,-.2,.5,1]], globe:[[.44,-.24,.74,1],[.22,-.12,.44,1]], orbit:[[.98,-.1,.95,1],[.4,-.78,.6,1]],
  plate:[[.48,0,.74,0],[0,.4,.42,0]], code:[[.48,0,.74,0],[0,.4,.42,0]], mask:[[.48,0,.78,0],[0,.4,.42,0]], bucket:[[.48,-.02,.72,1],[0,.38,.38,1]], chat:[[.48,.02,.74,0],[0,.4,.42,0]], news:[[.48,0,.76,0],[0,.4,.42,0]],
  namaste:[[.32,.3,.82,0],[0,.35,.44,0]],
};
const shapes = {};
/* Background behind each shape. The first two follow light or dark mode. */
const ground = {plate:'#ffb39a', code:'#cdeb7c', mask:'#ffd64a', bucket:'#a6dccb', chat:'#ffb5d3', news:'#cfc2ff', namaste:'#ff7a4d'};
const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const darkMode = matchMedia('(prefers-color-scheme:dark)'), root = document.documentElement;
const isDark = () => root.dataset.theme ? root.dataset.theme=='dark' : darkMode.matches;
const groundOf = k => rgb(ground[k] || (isDark()?'#171514':'#f3f2f0'));
const inkOf = k => rgb(!ground[k] && isDark() ? '#f3f2f0' : '#171514');
const blend = (a,b,f) => a.map((v,i)=>Math.round(v+(b[i]-v)*f));
let painted = '';

/* ---------- WebGL ---------- */
const cv = $('#gl'), gl = cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
const vert = `attribute vec4 a,b,r;uniform float m,t,asp,px,burst;uniform vec4 A,B;uniform vec2 yaw,mp;uniform float tilt;uniform vec3 ink,hot;varying vec4 c;
vec3 turn(vec3 p,float y){float s=sin(y),k=cos(y);p=vec3(p.x*k+p.z*s,p.y,p.z*k-p.x*s);s=sin(tilt);k=cos(tilt);return vec3(p.x,p.y*k-p.z*s,p.z*k+p.y*s);}
void main(){float k=smoothstep(r.x*.45,r.x*.45+.55,m);vec3 p=mix(turn(a.xyz,yaw.x),turn(b.xyz,yaw.y),k);
p+=(r.yzw-.5)*sin(k*3.1416)*1.7*burst+.006*sin(t*1.3+r.yzw*40.);vec4 S=mix(A,B,smoothstep(0.,1.,m));
float w=3.4/(3.4-p.z);vec2 q=S.xy*vec2(asp,1.)+p.xy*S.z*w;vec2 d=q-mp*vec2(asp,1.);float l=length(d);q+=d/(l+.001)*.13*exp(-l*l*22.);
gl_Position=vec4(q/vec2(asp,1.),0.,1.);float h=mix(a.w,b.w,k);gl_PointSize=px*(.75+.6*r.y+.5*h)*w*w;
float o=mix(.2,.95,smoothstep(-.9,.7,p.z));c=vec4(mix(ink,hot,h),mix(o,1.,h*.6));}`;
const frag = `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=c.a*smoothstep(.5,.3,d);gl_FragColor=vec4(c.rgb*a,a);}`;
let U, bufs = {}, prog, loc;
const setup = () => {
  prog = gl.createProgram();
  for (const [k,s] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) { const h = gl.createShader(k); gl.shaderSource(h,s); gl.compileShader(h); if (!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost()) console.error(gl.getShaderInfoLog(h)); gl.attachShader(prog,h); }
  gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  U = Object.fromEntries(['m','t','asp','px','burst','A','B','yaw','mp','tilt','ink','hot'].map(n=>[n,gl.getUniformLocation(prog,n)])); loc = ['a','b','r'].map(n=>gl.getAttribLocation(prog,n)); loc.forEach(l=>gl.enableVertexAttribArray(l)); bufs = {};
};
const seeds = fill(()=>[rand(),rand(),rand(),rand()]);
const buf = (k,data) => { if (!bufs[k]) { bufs[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bufs[k]); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW); } return bufs[k]; };
const shape = k => shapes[k] ??= make[k]();
const point = (l,b) => { gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0); };

/* ---------- Scroll and frame loop ---------- */
const secs = $$('[data-shape]'), jobs = $$('.job'), words = $$('#say span'), bar = $('#bar'), paper = $('#paper');
let mids = [], vw = 0, vh = 0, dpr = 1, pTop = 0, pEnd = 0, start = 0, dirty = true, lit = -1;
const measure = () => {
  vw = document.documentElement.clientWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio||1,2);
  const top = e => e.getBoundingClientRect().top+scrollY;
  mids = secs.map((s,i)=> i ? Math.min(top(s)+s.offsetHeight/2-vh/2, document.documentElement.scrollHeight-vh) : 0);
  pTop = top(paper); pEnd = pTop+paper.offsetHeight;
  const w = Math.round(cv.clientWidth*dpr), h = Math.round(cv.clientHeight*dpr); if (cv.width!==w||cv.height!==h) { cv.width=w; cv.height=h; }
  dirty = true;
};
const yawOf = (k,t) => (spot[k][0][3] ? t*.16-.25 : Math.sin(t*.55)*.42-.12)+mouse.nx*.3;
const frame = now => {
  requestAnimationFrame(frame);
  start ||= now; const still = calm.matches, t = still ? 0 : (now-start)/1000, y = scrollY;
  if (still && !dirty) return; dirty = false;
  if (y < vh && !still) stretch(t);
  bar.classList.toggle('on', y+40>pTop && y+40<pEnd); bar.classList.toggle('solid', y>vh*.12 && !(y+40>pTop && y+40<pEnd));
  const r = words[0].parentNode.getBoundingClientRect(), n = still ? words.length : Math.round(words.length*Math.min(1,Math.max(0,(vh*.85-r.top)/(vh*.35+r.height)))); if (n!==lit) { lit = n; words.forEach((e,i)=>e.classList.toggle('lit',i<n)); }
  jobs.forEach(j=>{ const b = j.getBoundingClientRect(); j.classList.toggle('in', b.top<vh*.4&&b.bottom>vh*.6); });
  let i = 0; while (i<mids.length-2 && y>mids[i+1]) i++;
  let a = secs[i].dataset.shape, b = secs[i+1].dataset.shape, f = Math.min(1,Math.max(0,(y-mids[i])/(mids[i+1]-mids[i]))); f = Math.min(1,Math.max(0,(f-.2)/.6));
  if (still) f = Math.round(f); else if (t<2.2 && i==0 && f==0) { b = 'globe'; a = 'cloud'; f = 1-(1-t/2.2)**3; }
  const bg = blend(groundOf(a),groundOf(b),f), ink = inkOf(f<.5?a:b), paint = `rgb(${bg})|rgb(${ink})`;
  if (paint!==painted) { painted = paint; const [p,q] = paint.split('|'); root.style.setProperty('--bg',p); root.style.setProperty('--fg',q); }
  if (!gl || gl.isContextLost() || (y>=pTop && y+vh<=pEnd)) return;
  const v = vw<760?1:0, same = shape(a)===shape(b);
  gl.viewport(0,0,cv.width,cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
  point(loc[0],buf(a=='orbit'?'globe':a,shape(a))); point(loc[1],buf(b=='orbit'?'globe':b,shape(b))); point(loc[2],buf('seeds',seeds));
  gl.uniform1f(U.m,f); gl.uniform3fv(U.ink,ink.map(c=>c/255)); gl.uniform3fv(U.hot,[.93,.2,.04]); gl.uniform1f(U.t,t); gl.uniform1f(U.asp,cv.width/cv.height); gl.uniform1f(U.px,dpr*(v?1.9:2.5)); gl.uniform1f(U.burst,same||a=='cloud'?0:1);
  gl.uniform4fv(U.A,spot[a][v]); gl.uniform4fv(U.B,spot[b][v]); gl.uniform2f(U.yaw,yawOf(a,t),yawOf(b,t)); gl.uniform1f(U.tilt,.22-mouse.ny*.18); gl.uniform2f(U.mp,mouse.x/vw*2-1,1-mouse.y/vh*2);
  gl.drawArrays(gl.POINTS,0,N);
};
addEventListener('pointermove',e=>{ if (e.pointerType=='touch'&&!e.isPrimary) return; mouse.x=e.clientX; mouse.y=e.clientY; mouse.nx=e.clientX/innerWidth*2-1; mouse.ny=e.clientY/innerHeight*2-1; dirty = true; },{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{ mouse.x=mouse.y=-1e4; mouse.nx=mouse.ny=0; });
darkMode.addEventListener('change',()=>dirty=true);
addEventListener('scroll',()=>dirty=true,{passive:true});
let lastW = 0;
const watchSize = new ResizeObserver(()=>{ if (innerWidth!==lastW) { lastW = innerWidth; fit(); } measure(); });
if (gl) { setup(); cv.addEventListener('webglcontextlost',e=>e.preventDefault()); cv.addEventListener('webglcontextrestored',()=>{setup();dirty=true;}); }
watchSize.observe(document.body);
requestAnimationFrame(frame);
/* Refit once the real fonts are in, and prepare the remaining shapes while idle. */
Promise.all([document.fonts.load('800 100px Anybody'),document.fonts.load('800 100px Mukta','नमस्ते')]).catch(()=>{}).then(()=>{ fit(); measure(); delete shapes.namaste; delete bufs.namaste; const q = Object.keys(make); const next = () => { const k = q.shift(); if (k) { shape(k); setTimeout(next,30); } }; setTimeout(next,400); });

$('#copy').addEventListener('click',async e=>{ const b = e.currentTarget; try { await navigator.clipboard.writeText('siddharth.soni588@gmail.com'); b.textContent='Copied'; } catch { b.textContent='Select the address to copy'; } setTimeout(()=>b.textContent='Copy',2500); });
}
