const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const motionButton = $('#motion');
let motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
try { const choice = localStorage.getItem('portfolio-motion'); if (choice) motion = choice === 'on'; } catch {}
function updateMotion() {
  document.documentElement.dataset.motion = motion ? 'on' : 'off';
  motionButton.setAttribute('aria-pressed', String(motion));
  motionButton.setAttribute('aria-label', motion ? 'Pause animations' : 'Play animations');
  $('.pause').textContent = motion ? 'Ⅱ' : '▷';
  $('.motiontext').textContent = motion ? 'Motion on' : 'Motion off';
}
updateMotion();
const scenes = all('.art canvas');
const hue = {ragbot:293,dashboards:168,ticketing:20,'file-search':218};
const visible = new Set();
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
  if (!motion && entry.isIntersecting) render(entry.target);
}));
const hero = $('.hero');
const embers = $('#embers');
const canvases = [...scenes, ...(embers ? [embers] : [])];
const turn = new WeakMap();
let clock = 0, last = 0, frame = 0;
function size(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio,1.6);
  if (canvas.width !== Math.round(w*d) || canvas.height !== Math.round(h*d)) {
    canvas.width = Math.round(w*d); canvas.height = Math.round(h*d);
  }
  const ctx = canvas.getContext('2d'); ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}
function render(canvas) {
  const {ctx:c,w,h} = size(canvas); if (!w || !h) return;
  if (canvas === embers) {
    for(let i=0;i<37;i++){
      const depth=(i*17%31+5)/36;
      const x=((i*171.3+clock*(3+depth*8))%w),y=h-((i*61+clock*depth*9)%h);
      c.fillStyle='rgba(255,193,178,'+(depth*.45)+')';c.beginPath();c.arc(x,y,.45+depth,0,Math.PI*2);c.fill();
    }
    return;
  }
  const kind=canvas.parentElement.dataset.art, color=hue[kind], u=Math.min(w*.19,h*.31);
  const theta=clock*(kind==='ragbot'?.21:.10)+.5+(turn.get(canvas)||0);
  function project([x,y,z]){
    const a=x*Math.cos(theta)-z*Math.sin(theta), b=x*Math.sin(theta)+z*Math.cos(theta);
    const depth=b*.91-y*.41, scale=5.8/(5.8-depth*.38);
    return [w*.5+a*u*scale,h*.55+(b*.41+y*.91)*u*scale,depth];
  }
  function path(points,stroke,fill,width=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}c.strokeStyle=stroke;c.lineWidth=width;c.stroke();
  }
  const ink=(l,a=1)=>'hsla('+color+',82%,'+l+'%,'+a+')';
  for(let i=-7;i<=7;i++){
    path([project([i,.92,-7]),project([i,.92,7])],ink(73,.095));
    path([project([-7,.92,i]),project([7,.92,i])],ink(73,.095));
  }
  if(kind==='ragbot'){
    const tube=(t,p)=>{const r=.9+.34*Math.cos(3*t)+.18*Math.cos(p);return [r*Math.cos(2*t),.60*Math.sin(3*t)+.18*Math.sin(p),r*Math.sin(2*t)]};
    for(let j=0;j<13;j++){
      const points=[];for(let i=0;i<=115;i++)points.push(project(tube(i*Math.PI/57.5,j*Math.PI/6.5)));
      path(points,ink(65+j*1.7,.65),null,1);
    }
    for(let i=0;i<84;i++){
      const points=[];for(let j=0;j<=14;j++)points.push(project(tube(i*Math.PI/42,j*Math.PI/7)));
      path(points,ink(79,.38));
    }
    return;
  }
  const faces=[];
  function box(x,y,z,dx,dy,dz){
    const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,d])=>project([x+a*dx,y+b*dy,z+d*dz]));
    [[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[0,1,5,4],[3,2,6,7]].forEach((f,k)=>{
      const points=f.map(i=>v[i]);faces.push({points,depth:points.reduce((s,p)=>s+p[2],0)/4,light:[26,39,22,46,67,20][k]});
    });
  }
  if(kind==='dashboards'){
    [0.38,.62,.86,1.14].forEach((height,i)=>box((i-1.5)*.6,.83-height*.8,0,.22,height*.8,.33));
    box(0,.9,0,1.35,.055,.55);
  }else if(kind==='ticketing'){
    const nodes=[[0,-.22,0],[-1.22,.17,-.53],[1.15,.15,-.65],[.61,.28,1.04],[-.84,.3,.89]];
    nodes.slice(1).forEach(p=>path([project(nodes[0]),project(p)],ink(80,.92),null,2));
    nodes.forEach(([x,y,z],i)=>{const s=i?.24:.39;box(x,y,z,s,s,s)});
  }else{
    for(let i=0;i<4;i++)box(0,.42-i*.33,0,1,.07,.65);
  }
  faces.sort((a,b)=>a.depth-b.depth).forEach(f=>path(f.points,ink(83,.88),ink(f.light),1.15));
}
function animate(now){
  frame=0;if(!motion)return;
  if(now-last>42){clock+=Math.min(now-last,75)/1000;last=now;visible.forEach(render)}
  frame=requestAnimationFrame(animate);
}
canvases.forEach(canvas=>{
  observer.observe(canvas);render(canvas);
  if(canvas!==embers)canvas.parentElement.addEventListener('pointermove',event=>{
    if(!motion)return;const b=canvas.getBoundingClientRect();turn.set(canvas,((event.clientX-b.left)/b.width-.5)*.85);
  });
});
hero?.addEventListener('pointermove',event=>{
  if(!motion)return;const b=hero.getBoundingClientRect();hero.style.setProperty('--dx',((event.clientX-b.left)/b.width-.5)*11+'px');hero.style.setProperty('--dy',((event.clientY-b.top)/b.height-.5)*7+'px');
});
motionButton.onclick=()=>{
  motion=!motion;try{localStorage.setItem('portfolio-motion',motion?'on':'off')}catch{}
  updateMotion();if(frame)cancelAnimationFrame(frame);if(motion)frame=requestAnimationFrame(animate);
};
if(motion)frame=requestAnimationFrame(animate);
window.addEventListener('resize',()=>visible.forEach(render));
all('[data-filter]').forEach(button=>button.onclick=()=>{
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  all('.archive .card').forEach(card=>{card.hidden=button.dataset.filter!=='all'&&!button.dataset.filter.split(',').includes(card.querySelector('.art').dataset.art)});
});
const metrics={Finance:['Operating profit (₹ lakh)',[12,16,14,21]],Sales:['Orders received',[128,153,146,194]],Marketing:['Campaign enquiries',[71,91,108,126]]};
function chart(){const [label,values]=metrics[$('#metric').value];$('#chart').innerHTML='<h3>'+label+'</h3>'+values.map((v,i)=>'<div class="metricrow"><span>Q'+(i+1)+'</span><div class="bar" style="width:'+v/Math.max(...values)*100+'%"></div><strong>'+v+'</strong></div>').join('')}
if($('#metric')){$('#metric').onchange=chart;chart()}
const notes=[
  ['ragbot python deploy deployed deployment netlify website hosted retrieval bot','RAGBot','Bala built RAGBot in Python, created its website, and deployed it using Netlify.'],
  ['dashboard dashboards marketing finance financial sales reporting data interactive','Interactive dashboards','Bala built interactive dashboards covering finance, sales, and marketing.'],
  ['ticket tickets support employee technician technicians workflow issues appsheet','IT ticketing system','Employees report issues, administrators assign tickets, and technicians record resolution notes.']
];
if($('#retrieve'))$('#retrieve').onsubmit=event=>{
  event.preventDefault();const words=new Set($('#query').value.toLowerCase().match(/[a-z0-9]+/g)||[]);
  const results=notes.map(([keys,title,passage])=>({title,passage,score:keys.split(' ').filter(k=>words.has(k)).length})).sort((a,b)=>b.score-a.score);
  const best=results[0];$('#answer').textContent=best.score?best.title+' — '+best.passage:'No matching passage. Try a question about RAGBot, dashboards, or IT tickets.';
};
