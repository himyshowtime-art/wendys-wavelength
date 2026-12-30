'use strict';
const $=id=>document.getElementById(id);
const all=sel=>Array.from(document.querySelectorAll(sel));
const tau=Math.PI*2;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width: 800px)');
const nav=all('#nav a');
const sections=nav.map(link=>$(link.hash.slice(1)));
const header=$('header');
const menu=$('menu');
function menuSet(show){
 header.classList.toggle('expanded',show);
 menu.setAttribute('aria-expanded',String(show));
}
function updateScroll(){
 header.classList.toggle('solidBar',scrollY>30);
 const cur=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.39).pop()||sections[0];
 const last=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
 nav.forEach((a,i)=>{
   if(sections[i]===(last?sections.at(-1):cur))a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
 });
}
menu.onclick=()=>menuSet(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuSet(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('expanded')){menuSet(false);menu.focus()}
});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))menuSet(false)});
window.addEventListener('scroll',updateScroll,{passive:true});
updateScroll();
const gallery=$('gallery'),pic=$('big');
const photos=[
 ['bass','On bass','Wendy playing a red electric bass onstage.'],
 ['stage','The one where we all got the memo','Five friends posing together beside a drum kit onstage.'],
 ['heart','Takes two to make a heart','Two friends forming a heart with their hands on a deck.'],
 ['hall','A very low camera angle','Five friends posing in a tall, sunlit hall.'],
 ['band','Band festival, 2024','Group photo with signs at the band festival.'],
 ['case','Yes, there’s the peace sign.','Wendy giving the peace sign in an atrium.'],
 ['stage2','First take','Five students beneath a blue screen onstage.'],
 ['stage3','A little more serious','A second group photo in the music room.'],
 ['seat','One more for the camera','Wendy making a peace sign in an auditorium.'],
 ['frame','A photo of a photo','A framed group picture on a wooden table.']
];
const lifeOrder=[0,6,7,1,2,3,4,5,8,9];
const lifeFrames=lifeOrder.map(id=>photos[id]);
const studioFrames={
 branches:[
  ['branches','Eternal Branches, outside among the trees.','A tall sculpture of branches, ribbons, and blue and gold roots on pale gravel.'],
  ['fibers','I laid out the colors in loose strands before pressing them together.','Hands laying out long tufts of blue and gold fiber.'],
  ['cups','The cups held the alum solution. I used cotton, felt, plush, and mesh.','Several differently textured samples hanging in blue and green liquid.'],
  ['crystals','The green patch at the top right reminds me of lichen. In the bottom row you can still see the mesh.','Six crystallized fabric samples, some dense and others still translucent.'],
  ['brush','I wrapped the wood in cloth, then painted over it. You can see the weave under the blue.','A brush applying blue paint to coarse cloth over a branch.'],
  ['roots','Down at the roots, I wanted the colors of weathered bronze.','Gold, turquoise, and green textures extend from the roots into white gravel.']
 ],
 equation:[
  ['equation','The Human Equation, all three panels together.','Painted panels stand at different angles with paper and wires trailing onto the floor.'],
  ['sketch','My layout on paper. Each panel gets a different version of the same figure.','A sketchbook drawing of three human outlines, annotated with material choices.'],
  ['discs','Even after I bent the CDs, they still split the light into colors.','A group of flat and curled discs with bands of reflected color.'],
  ['panels','Joining two panels at an angle so the figures can face each other.','Applying glue at the corner of two painted panels.'],
  ['paper','I left one side of the face open. You can see a few wires slipping through.','A half-formed paper face beside an empty white profile.'],
  ['wires','Follow the yellow wire to the hand on the right. Who’s in control?','A brain of folded CDs between two sculpted hands holding a web of wires.']
 ]
};
let frames=lifeFrames,index=0;
function showFrame(i){
 index=(i+frames.length)%frames.length;
 const [file,caption,alt]=frames[index];
 pic.src=(frames===lifeFrames?'photos/':'art/')+file+'.webp';
 pic.alt=alt;
 $('counter').textContent=(index+1)+' / '+frames.length;
 $('caption').textContent=caption;
}
function openGallery(slides,start,label){
 frames=slides;
 gallery.setAttribute('aria-label',label);
 showFrame(start);
 gallery.showModal();
}
all('[data-photo]').forEach(btn=>btn.onclick=()=>{
 openGallery(lifeFrames,lifeOrder.indexOf(Number(btn.dataset.photo)),'Photo gallery');
});
const installations=all('[data-work]');
installations.forEach(work=>{
 work.querySelectorAll('[data-frame]').forEach(btn=>btn.onclick=()=>{
   openGallery(studioFrames[work.dataset.work],Number(btn.dataset.frame),work.querySelector('h2').textContent);
 });
});
function chooseWork(focus){
 const second=location.hash==='#the-human-equation';
 installations.forEach(work=>{
  work.hidden=(work.dataset.work==='equation')!==second;
  if(focus && !work.hidden){
   const title=work.querySelector('h2');
   title.tabIndex=-1;
   title.focus({preventScroll:true});
  }
 });
}
chooseWork(false);
window.addEventListener('hashchange',()=>{
 if(location.hash==='#art'||location.hash==='#the-human-equation')chooseWork(true);
});
$('prev').onclick=()=>showFrame(index-1);
$('next').onclick=()=>showFrame(index+1);
$('close').onclick=()=>gallery.close();
gallery.onclick=e=>{if(e.target===gallery || e.target.classList.contains('full'))gallery.close()};
gallery.onkeydown=e=>{
 if(e.key==='ArrowLeft')showFrame(index-1);
 if(e.key==='ArrowRight')showFrame(index+1);
};
let tx,ty;
gallery.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
gallery.addEventListener('touchend',e=>{
 const x=e.changedTouches[0].clientX-tx, y=e.changedTouches[0].clientY-ty;
 if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)showFrame(index-Math.sign(x));
},{passive:true});
const pitch=$('pitch'),opening=$('opening'),capacity=$('capacity'),change=$('change');
const sliders=[pitch,opening,capacity,change];
function colorRange(el){el.style.setProperty('--progress',(el.value-el.min)/(el.max-el.min)*100+'%')}
sliders.forEach(colorRange);
let soundOn=false,audio,voice,stopTimer,statusTimer,ringTime=-4000;
function soundToggle(enabled){
 soundOn=enabled;
 document.querySelector('.tune').hidden=!enabled;document.querySelector('.scroll').hidden=enabled;
 $('sound').setAttribute('aria-pressed',String(enabled));
 $('soundLabel').textContent=enabled?'Sound on':'Sound off';
 if(!enabled)stop();
}
function stop(){
 if(voice){
   const t=audio.currentTime;
   voice.volume.gain.cancelScheduledValues(t);
   voice.volume.gain.setTargetAtTime(0,t,.012);
   voice.osc.stop(t+.07);
   voice=null;
   if(dims.vessel)drawVessel(0);
 }
 clearTimeout(stopTimer);
 for(const id of ['playNote','listen','octave']){
  $(id).classList.remove('playing');
  $(id).querySelector('span').textContent=({playNote:'Play a note',listen:'Hear the tone',octave:'Hear the octave'})[id];
 }
}
function tone(freq,id,short=false){
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume();
  stop();soundToggle(true);
  const t=audio.currentTime,duration=short ? .42 : 1.65;
  const osc=audio.createOscillator(),volume=audio.createGain();
  osc.type='sine';osc.frequency.value=freq;
  // One note, or the two frequencies of an octave with a short silent gap.
  const envelope=(start,end)=>{
   volume.gain.setValueAtTime(.0001,start);
   volume.gain.linearRampToValueAtTime(.109,start+.034);
   volume.gain.exponentialRampToValueAtTime(.035,start+(end-start)*.62);
   volume.gain.exponentialRampToValueAtTime(.0001,end);
  };
  if(id==='octave'){
   envelope(t,t+.74);
   osc.frequency.setValueAtTime(freq*2,t+.8);
   envelope(t+.87,t+duration);
  }else envelope(t,t+duration);
  osc.connect(volume);volume.connect(audio.destination);
  osc.start(t);osc.stop(t+duration+.05);
  voice={osc,volume,id};
  if(!short){
   $(id).classList.add('playing');
   $(id).querySelector('span').textContent=id==='octave'?'440 → 880 Hz':'Stop tone';
  }
  stopTimer=setTimeout(stop,duration*1000);
  if(id==='playNote'){
   ringTime=performance.now();
   $('home').classList.remove('struck');void $('home').offsetWidth;$('home').classList.add('struck');
  }
 }catch(err){
  soundToggle(false);$('message').textContent='Sound is unavailable in this browser. You can still use the visual models.';
  clearTimeout(statusTimer);statusTimer=setTimeout(()=>$('message').textContent='',5000);
 }
}
function freq(){return 343/tau*Math.sqrt((+opening.value*1e-4)/(+capacity.value*1e-6*.03))}
function displayLab(){
 $('frequency').textContent=Math.round(freq());
 const solved=+opening.value===5 && +capacity.value===500;
 const label=$('modelLabel');
 const title=solved?'Back in tune!':'Model frequency';
 if(label.textContent!==title)label.textContent=title;
 label.classList.toggle('solved',solved);
 $('oa').textContent=(+opening.value).toFixed(1)+' cm²';
 $('ov').textContent=capacity.value+' cm³';
 opening.setAttribute('aria-valuetext',opening.value+' square centimeters');
 capacity.setAttribute('aria-valuetext',capacity.value+' cubic centimeters');
}
$('sound').onclick=()=>{
 if(soundOn){soundToggle(false);return}
 const rect=$('sound-lab').getBoundingClientRect();
 const labVisible=rect.top<innerHeight*.65&&rect.bottom>innerHeight*.4;
 tone(labVisible?freq():+pitch.value,labVisible?'listen':'playNote',true)
};
$('playNote').onclick=()=>voice?.id==='playNote'?stop():tone(+pitch.value,'playNote');
$('octave').onclick=()=>voice?.id==='octave'?stop():tone(440,'octave');
$('listen').onclick=()=>voice?.id==='listen'?stop():tone(freq(),'listen');
$('restart').onclick=()=>{
 stop();opening.value=2.5;capacity.value=250;
 displayLab();colorRange(opening);colorRange(capacity);drawVessel(0);
};
displayLab();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const art=document.querySelector('.art');
const dims={};
function fit(id){
 const c=$(id),ctx=c.getContext('2d');
 const w=c.clientWidth,h=c.clientHeight;
 const k=Math.min(devicePixelRatio||1,id==='ribbon'&&w>950?1.25:2);
 c.width=Math.round(w*k);c.height=Math.round(h*k);
 ctx.setTransform(k,0,0,k,0,0);
 dims[id]={c:ctx,w,h};
}
function rand(n){
 return ()=>{n=(n*16807)%2147483647;return n/2147483647}
}
function ink(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function light(c,x,y,r,rgb,opacity){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba('+rgb+','+opacity+')');
 g.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function sky(){
 const {c,w,h}=dims.sky,random=rand(2455),mobile=narrow.matches;
 c.clearRect(0,0,w,h);
 light(c,w*.75,h*.46,Math.min(w,h)*.54,'91,81,184',.16);
 for(let i=0;i<Math.min(1850,w*h*.00125);i++){
  const x=random()*w,y=random()*h;
  let k=random();
  if((mobile&&y<h*.5)||(!mobile&&x<w*.48&&y<h*.7))k*=.5;
  if(k>.945)light(c,x,y,k*5,'125,142,255',.36);
  ink(c,x,y,.2+k*k*.9,'rgba(185,204,255,'+(.1+.74*k*k)+')');
 }
 const stars=mobile?[[.08,.6],[.82,.85],[.77,.53]]:[[.52,.18],[.886,.185],[.961,.61],[.652,.78],[.36,.87],[.073,.188],[.488,.69],[.572,.32]];
 stars.forEach(([x,y],i)=>{
  c.save();c.translate(x*w,y*h);
  const r=3+(i%3)*1.4;
  light(c,0,0,2*r,'130,139,255',.58);
  c.fillStyle='#f4e4ff';c.beginPath();c.moveTo(0,-r);
  for(let j=0;j<4;j++){c.quadraticCurveTo(.26,.1,r,0);c.rotate(tau/4)}
  c.closePath();c.fill();c.restore();
 });
}
function ribbon(t){
 const {c,w,h}=dims.ribbon;
 const mobile=narrow.matches;
 c.clearRect(0,0,w,h);
 const pulse=motion.matches?0:Math.max(0,1-(performance.now()-ringTime)/1750);
 const speed=motion.matches?0:t*.00032, tune=+pitch.value/440;
 const heightUnit=mobile?Math.min(h*.6,w):Math.min(h,w*.71);
 const yAnchor=mobile?art.offsetTop+art.offsetHeight*.55:h*.706;
 function shape(u,v){
  const flow=u*6.5+v*.84+speed*.64;
  const main=mobile?.018-.16*Math.sin(u*5.1-2):.032-u*.176+.08*Math.sin(4.9*u-.18);
  const base=mobile?main:main+Math.sin(u*10+speed*.34)*.011;
  const amp=mobile?.23:(.112+.07*Math.cos(u*tau+.55));
  const n=amp*(.64+.52*v)*Math.cos(u*7.4+speed*.5+v*1.55+.2);
  const fine=.055*Math.sin((u*9.4+u*1.22*tune)-v*1.6-speed*.6);
  const shift=mobile?0:.22*Math.pow(1-u,3);
  return yAnchor+heightUnit*(base+fine+n-shift*.18+.087*v*Math.cos(flow)+pulse*.056*Math.cos(t*.009-u*14));
 }
 const g=c.createLinearGradient(0,0,w,0);
 [[0,'#7448f4'],[.16,'#8865f6'],[.33,'#4c67ea'],[.52,'#6867ff'],[.67,'#c29fff'],[.81,'#509afe'],[1,'#4ee5ff']].forEach(p=>g.addColorStop(...p));
 c.strokeStyle=g;
 const line=(v,delta=0)=>{
  c.beginPath();
  for(let x=0;x<w+7;x+=6)c.lineTo(x,shape(x/w,v)+delta);
  c.stroke();
 };
 c.globalCompositeOperation='lighter';
 for(let j=0;j<8;j++){
  c.globalAlpha=.016+pulse*.006;c.lineWidth=(8-j)*9;
  line(.36-j*.081);
 }
 const N=mobile?36:58;
 for(let i=0;i<N;i++){
   const v=i/(N-1)*2-1;
   c.globalAlpha=.055+Math.pow(1-Math.abs(v),1)*.15+.048*Math.sin(i*.26)+pulse*.028;
   c.lineWidth=.62;
   line(v);
 }
 c.globalAlpha=.45;c.lineWidth=.92;line(-.29);c.globalAlpha=.22;line(.67);
 const r=rand(731);
 for(let i=0;i<(mobile?440:1400);i++){
  const u=r(),v=r()*2-1,fl=r();
  const y=shape(u,v)+(r()-.5)*heightUnit*(.05+fl*.18);
  c.globalAlpha=(.18+r()*.5)*(.7+.3*Math.sin(speed*5+fl*125));
  c.fillStyle=u<.62?'#a59bff':'#8ecbff';const d=r()*1.28+.33;c.fillRect(u*w,y,d,d);
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
$('home').addEventListener('pointermove',e=>{
 if(motion.matches||e.pointerType==='touch')return;
 art.style.setProperty('--x',((e.clientX/innerWidth-.5)*19)+'px');
 art.style.setProperty('--y',((e.clientY/innerHeight-.5)*19)+'px');
});
// The controls change idealized illustrations, never a reported measurement.
const elapsed=$('elapsed');
function drawDrop(){
 const t=Number(elapsed.value)/1000, g=9.81, k=8;
 const free=.5*g*t*t;
 const tube=g/k*(t+Math.expm1(-k*t)/k);
 for(const [name,d] of [['free',free],['tube',tube]]){
  const y=72+d*220;
  $(name+'Magnet').setAttribute('y',y);
  $(name+'Trail').setAttribute('d','M'+(name==='free'?118:324)+' 72V'+y);
 }
 $('elapsedVal').textContent=elapsed.value+' ms';
 elapsed.setAttribute('aria-valuetext',elapsed.value+' milliseconds');
 colorRange(elapsed);
}
elapsed.oninput=drawDrop;
drawDrop();
const studies=all('[data-study]');
studies.forEach(button=>button.onclick=()=>{
 const showCone=button.dataset.study==='cone';
 studies.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 $('coneStudy').hidden=!showCone;
 $('dropStudy').hidden=showCone;
 if(showCone){fit('experiment');drawScale()}else drawDrop();
});
function drawScale(){
 const {c,w,h}=dims.experiment;
 const f=(+change.value-20)/70;
 $('changeVal').textContent=change.value+'%';
 change.setAttribute('aria-valuetext',change.value+' percent');
 c.clearRect(0,0,w,h);
 c.save();c.translate(w/2,h*.53);c.scale(h/350,h/350);
 c.strokeStyle='#b4bdf621';c.lineWidth=.75;
 for(let r=60;r<=150;r+=30){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 for(let i=0;i<72;i++){
  c.rotate(tau/72);c.beginPath();c.moveTo(0,150);c.lineTo(0,i%6===0?141:146);c.stroke()
 }
 c.beginPath();c.setLineDash([3,7]);c.moveTo(0,-155);c.lineTo(0,154);c.strokeStyle='#a6aedc70';c.stroke();c.setLineDash([]);
 light(c,0,8,132,'124,111,255',.2);
 c.lineWidth=2.2;c.strokeStyle='#e8d7ff';c.lineCap='round';
 c.beginPath();c.moveTo(0,122);c.quadraticCurveTo(2,42,0,-105);c.stroke();
 for(let layer=0;layer<9;layer++){
  for(let side of [-1,1]){
   c.save();
   const size=Math.sin((layer+.58)/10*Math.PI)*.8+.3;
   const y=-85+layer*23;
   const a=(.52+layer*.16)*(1-.78*f);
   c.translate(side*2,y);c.scale(side,1);c.rotate(a);c.scale(size,size*.73+.28);
   const grad=c.createLinearGradient(0,0,15,-103);
   grad.addColorStop(0,'#292455');grad.addColorStop(.6,'#4b5292');grad.addColorStop(1,layer%2?'#75cefb':'#cab7ff');
   c.fillStyle=grad;c.lineWidth=1.25;c.strokeStyle='#c5d6ff';
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(2,-29,-17,-69,10,-93);c.bezierCurveTo(36,-70,20,-29,0,0);c.closePath();c.fill();c.stroke();
   c.lineWidth=.85;c.strokeStyle='#c2edffae';
   for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(1,-4);c.bezierCurveTo(4,-31,12+k*14,-58,10,-91);c.stroke()}
   ink(c,10,-93,1.7,'#e6e9ff');
   c.restore();
  }
 }
 c.restore();
}
function drawVessel(t){
 const {c,w,h}=dims.vessel;
 const hz=freq();
 const k=Math.min(w/477,h/430),r=67*Math.cbrt(+capacity.value/220);
 const depth=1.31*r,l=17*Math.sqrt(+opening.value),neck=43;
 const on=voice?.id==='listen'&&!motion.matches;
 c.clearRect(0,0,w,h);
 c.strokeStyle='#818ee71c';c.lineWidth=.7;c.beginPath();
 for(let i=w/2%30;i<=w;i+=30){c.moveTo(i,0);c.lineTo(i,h)}
 for(let i=0;i<=h;i+=30){c.moveTo(0,i);c.lineTo(w,i)}c.stroke();
 const mid=h*.828;
 const col=c.createLinearGradient(0,0,w,0);
 col.addColorStop(0,'#6d8eff00');col.addColorStop(.24,'#bfa9ff');col.addColorStop(.72,'#76dbff');col.addColorStop(1,'#3fd5ff00');
 c.strokeStyle=col;
 for(let j=0;j<10;j++){
   c.beginPath();c.globalAlpha=j===0?.92:.15;
   c.lineWidth=j===0?1.8:.7;
   for(let i=0;i<=w;i+=2){
     const a=i/w;
     const val=Math.sin(a*tau*hz*.013-j*.08-(on?t*.012:0));
     const y=mid+val*(1-j*.045)*h*(on ? .092 : .068)*(.6+.4*Math.sin(a*Math.PI));
     c.lineTo(i,y);
   }
   c.stroke()
 }
 c.globalAlpha=1;
 c.save();c.translate(w*.53,h*.475);c.scale(k,k);
 light(c,0,0,156,'107,123,224',.3);
 const top=-depth*.4,bottom=depth*.6;
 const drawRing=(x,y,rx,ry,line,col,fill)=>{
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
   if(fill){c.fillStyle=fill;c.fill()}
   c.lineWidth=line;c.strokeStyle=col;c.stroke()
 };
 const chamber=c.createLinearGradient(-r,0,r,0);
 [[0,'#98bfff80'],[.08,'#94baff38'],[.31,'#1a296642'],[.7,'#756be73f'],[.91,'#ade7ff65'],[1,'#afa2ff26']].forEach(v=>chamber.addColorStop(...v));
 const tube=(radius,end,start,count)=>{
  const ellipse=radius*.33;
  c.beginPath();c.ellipse(0,end,radius,ellipse,0,0,Math.PI);
  c.lineTo(-radius,start);c.ellipse(0,start,radius,ellipse,0,Math.PI,tau);c.closePath();
  c.lineWidth=1.25;c.strokeStyle='#b4caff';c.fillStyle=chamber;c.fill();c.stroke();
  for(let j=0;j<count;j++){
   const y=end+(start-end)*j/count;
   drawRing(0,y,radius,ellipse,j===0?1.4:.8,j===0?'#bbbaff':'#bbc7ff62');
  }
  for(let a=0;a<tau;a+=tau/26){
   const x=radius*Math.cos(a),dy=ellipse*Math.sin(a);
   c.strokeStyle='#a4d9ff51';c.lineWidth=.7;c.beginPath();c.moveTo(x,start+dy);c.lineTo(x,end+dy);c.stroke()
  }
  drawRing(0,start,radius,ellipse,1.5,'#dfebff','#9fc8ff18')
 };
 tube(r,bottom,top,11);tube(l,top,top-neck,7);
 drawRing(0,top-neck,l,l*.33,2,'#cdf7ff','#1e255d');
 c.strokeStyle='#a4c4ff99';c.lineWidth=.7;c.setLineDash([2,4]);c.beginPath();c.moveTo(-l-7,top-neck);c.lineTo(-l-52,top-neck);c.moveTo(l+7,top-neck);c.lineTo(l+52,top-neck);c.stroke();c.setLineDash([]);
 const random=rand(24343);
 for(let i=0;i<55;i++){
  const y=random()*depth+top,x=(random()-.5)*r*1.83;
  ink(c,x,y+(on?Math.cos(t*.018+i*.1)*4:0),.7+random()*.92,'#d3f3ffc4');
 }
 light(c,0,top-neck,64,'125,222,255',on?.52:.22);
 c.restore()
}
for(const el of sliders){
 el.addEventListener('input',()=>{
  colorRange(el);
  if(el===change){drawScale();return}
  if(el===pitch){
   $('pitchVal').textContent=pitch.value+' Hz';
   pitch.setAttribute('aria-valuetext',pitch.value+' hertz');
   if(motion.matches)ribbon(0);
  }else{
   displayLab();drawVessel(0)
  }
  if(soundOn&&voice?.id===(el===pitch?'playNote':'listen')){
   voice.osc.frequency.setTargetAtTime(el===pitch?+pitch.value:freq(),audio.currentTime,.017)
  }
 });
 el.addEventListener('change',()=>{
  if(soundOn&&el!==change)tone(el===pitch?+pitch.value:freq(),el===pitch?'playNote':'listen',true)
 });
}
function resize(){
 ['sky','ribbon','experiment','vessel'].forEach(fit);
 sky();ribbon(0);if(!$('coneStudy').hidden)drawScale();drawVessel(0);updateScroll()
}
let visible=true,last=-100,labOn=false,lastWave=-100,delay=44;
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}).observe($('home'));
new IntersectionObserver(e=>labOn=e[0].isIntersecting).observe($('vessel'));
function tick(time){
 if(!motion.matches&&time-last>40){
  if(visible&&time-lastWave>delay){
   // Ease off when drawing competes with scrolling on slower devices.
   const start=performance.now();
   ribbon(time);
   delay=Math.min(400, Math.max(44,(performance.now()-start)*3));
   lastWave=time;
  }
  if(labOn&&voice?.id==='listen')drawVessel(time);
  last=time;
 }
 requestAnimationFrame(tick)
}
let timer;
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,100)});
document.fonts.ready.then(resize);
motion.addEventListener('change',resize);
resize();requestAnimationFrame(tick);

/* Keep the project, portrait and links still while Wendy introduces herself. */
const roles=all('[data-role-line]'), roleText=$('identity'), autoRoles=$('autoRoles');
const roleControls=document.querySelector('.roleControls');
let currentRole=0;
let autoplay=!motion.matches;
let roleTimer, heroVisible=false;
const readingTime=[4800,3300,2900,3500,3200];
function scheduleRole(){
 clearTimeout(roleTimer);
 if(autoplay && heroVisible && !document.hidden && !gallery.open){
  roleTimer=setTimeout(()=>displayRole((currentRole+1)%roles.length), readingTime[currentRole]);
 }
}
function setAutoplay(enabled){
 autoplay=enabled;
 const title=enabled?'Pause introductions':'Play introductions';
 autoRoles.setAttribute('aria-label',title);
 autoRoles.title=title;
 autoRoles.classList.toggle('paused',!enabled);
 scheduleRole();
}
function displayRole(index,manual=false){
 currentRole=index;
 const heading=roles[index].dataset.roleLine;
 roleText.textContent=heading;
 roleText.dataset.size=heading.length>16?'long':heading.length>14?'medium':'short';
 roles.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===i)));
 if(!motion.matches && roleText.animate){
  roleText.getAnimations().forEach(a=>a.cancel());
  roleText.animate([
   {opacity:.08,transform:'translateY(.19em)',filter:'blur(3px)'},
   {opacity:1,transform:'translateY(0)',filter:'blur(0px)'}
  ],{duration:490,easing:'cubic-bezier(.17,.8,.25,1)'});
 }
 if(manual)$('sceneUpdate').textContent=heading;
 scheduleRole();
}
roles.forEach((btn,i)=>{
 btn.title=btn.dataset.roleLine;
 btn.onclick=()=>{setAutoplay(false);displayRole(i,true)};
});
autoRoles.onclick=()=>setAutoplay(!autoplay);
roleControls.hidden=false;
setAutoplay(autoplay);
motion.addEventListener('change',()=>{if(motion.matches)setAutoplay(false)});
document.addEventListener('visibilitychange',scheduleRole);
gallery.addEventListener('close',scheduleRole);
new IntersectionObserver(([entry])=>{
 const inView=entry.isIntersecting && entry.intersectionRatio>=.6;
 if(inView===heroVisible)return;
 heroVisible=inView;
 if(inView && autoplay && $('home').dataset.scene==='music' && currentRole!==0)displayRole(0);
 else scheduleRole();
},{threshold:[0,.6]}).observe(document.querySelector('.intro'));

/* Photos are a separate manual control. Never move a reader or change a link on a timer. */
const views=all('[data-view]');
const sideInfo={
 music:{headline:2,text:$('myIntro').textContent,label:'Get to know me',anchor:'about'},
 physics:{headline:0,text:'Do thicker pinecone scales take longer to bend? I set my phone to time-lapse to find out.',label:'See my project',anchor:'research'},
 studio:{headline:3,text:'I wanted a tree that could keep growing after I put my tools down. I started with four fabrics and some alum.',label:'See my art',anchor:'art'},
 friends:{headline:2,text:'Five friends, three photos and exactly zero agreement on what to do with our hands.',label:'Meet my friends',anchor:'life'}
};
function setPortrait(view){
 const key=view.dataset.view;
 const info=sideInfo[key];
 $('home').dataset.scene=key;
 $('myIntro').textContent=info.text;
 $('meet').textContent=info.label;
 $('meet').href='#'+info.anchor;
 views.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===view)));
 if(info.headline!=null){setAutoplay(false);displayRole(info.headline)}
 $('sceneUpdate').textContent=view.textContent.trim()+'. '+info.text;
 if(scrollY>8)window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
}
views.forEach(view=>view.onclick=()=>setPortrait(view));
