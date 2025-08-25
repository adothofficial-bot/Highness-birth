/* ===========================
   CONFIG — Edit these easily
   =========================== */
const CONFIG = {
  herName: "HIGHNESS",        // shows in headings
  fromName: "Yours, always",  // (unused in UI here—add if you like)
  // 12:00 AM on Aug 27, 2025 PKT (UTC+05:00) == 2025-08-26T19:00:00Z
  targetISO_utc: "2025-08-26T19:00:00Z",
  autoplayOnReveal: false,    // browsers usually block autoplay; leave false
  candleCount: 5
};

/* ===========================
   DOM Shortcuts
   =========================== */
const cd = document.getElementById("countdown");
const reveal = document.getElementById("reveal");
const photoBtn = document.getElementById("photoBtn");
const photoInput = document.getElementById("photoInput");
const herPhoto = document.getElementById("herPhoto");
const musicBtn = document.getElementById("musicBtn");
const cutBtn = document.getElementById("cutBtn");
const balloonBtn = document.getElementById("balloonBtn");
const fireBtn = document.getElementById("fireBtn");
const cake = document.getElementById("cake");
const fx = document.getElementById("fx");
const ctx = fx.getContext("2d");
const audioEl = document.getElementById("bgm");

/* ===========================
   Resizing (for crisp canvas)
   =========================== */
let W=0,H=0, DPR = Math.min(2, window.devicePixelRatio || 1);
function resize(){
  W = fx.width = Math.floor(innerWidth * DPR);
  H = fx.height = Math.floor(innerHeight * DPR);
}
addEventListener("resize", resize, { passive:true });
resize();

/* ===========================
   Candles & Flames
   =========================== */
(function makeCandles(){
  const holder = document.getElementById("candles");
  holder.innerHTML = "";
  for(let i=0;i<CONFIG.candleCount;i++){
    const c = document.createElement("div");
    c.className = "candle";
    const f = document.createElement("div");
    f.className = "flame";
    c.appendChild(f);
    holder.appendChild(c);
  }
})();

/* ===========================
   Countdown to PKT midnight
   =========================== */
const targetTime = new Date(CONFIG.targetISO_utc).getTime();
function pad(n){ return String(n).padStart(2,"0"); }
function pill(value, label){
  const d = document.createElement("div");
  d.className = "pill";
  d.innerHTML = `<div class="num">${value}</div><div class="lab">${label}</div>`;
  return d;
}
function renderCountdown(msLeft){
  cd.innerHTML = "";
  if(msLeft <= 0){
    cd.style.display="none";
    doReveal();
    return;
  }
  const s = Math.floor(msLeft/1000);
  const days = Math.floor(s/86400);
  const hrs = Math.floor((s%86400)/3600);
  const mins = Math.floor((s%3600)/60);
  const secs = s%60;
  cd.appendChild(pill(days,"Days"));
  cd.appendChild(pill(pad(hrs),"Hours"));
  cd.appendChild(pill(pad(mins),"Minutes"));
  cd.appendChild(pill(pad(secs),"Seconds"));
  document.title = `⏳ ${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)} — Happy Birthday HIGHNESS`;
}
function tick(){ renderCountdown(targetTime - Date.now()); }
tick();
const cdTimer = setInterval(tick, 1000);

/* ===========================
   Reveal (at midnight)
   =========================== */
function doReveal(){
  reveal.hidden = false;
  document.title = "🎉 Happy Birthday HIGHNESS";
  burstConfetti(160);
  megaFireworks();
  floatHearts(22);
  // optional auto-cut for dramatic effect
  setTimeout(cutCake, 650);
  // try to autoplay if user interacted
  if(CONFIG.autoplayOnReveal && audioUnlocked) tryPlay();
}

/* ===========================
   Photo loader (local)
   =========================== */
photoBtn.addEventListener("click", ()=> photoInput.click());
photoInput.addEventListener("change", (e)=>{
  const file = e.target.files && e.target.files[0];
  if(!file) return;
  const url = URL.createObjectURL(file);
  herPhoto.src = url;
  herPhoto.onload = ()=> herPhoto.classList.add("show");
});

/* ===========================
   Music controls
   =========================== */
// IMPORTANT: You must place your licensed file in the same folder
// and name it exactly: memories-of-a-friend.mp3
let playing = false;
let audioUnlocked = false;
function tryPlay(){
  audioEl.play().then(()=>{
    playing = true;
    musicBtn.textContent = "Pause music ❚❚";
  }).catch(()=>{/* autoplay blocked */});
}
musicBtn.addEventListener("click", ()=>{
  // First user gesture unlocks audio
  if(!audioUnlocked){ audioUnlocked = true; }
  if(!playing){ tryPlay(); }
  else{
    audioEl.pause();
    playing = false;
    musicBtn.textContent = "Play music ♫";
  }
});

/* ===========================
   Cake cutting + extinguish
   =========================== */
let cutOnce = false;
function cutCake(){
  if(cutOnce) return; cutOnce = true;
  cake.classList.add("cutting");
  // extinguish flames -> show smoke
  [...document.querySelectorAll(".flame")].forEach(f=>{
    f.style.display="none";
    const s = document.createElement("div");
    s.className = "smoke";
    f.parentElement.appendChild(s);
  });
  burstConfetti(120);
  setTimeout(()=>{ firework(Math.random()*W, H*0.4); }, 400);
}
cutBtn.addEventListener("click", cutCake);
cake.addEventListener("click", cutCake);
cake.addEventListener("keydown", (e)=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); cutCake(); }});

/* ===========================
   Balloons & Hearts
   =========================== */
function releaseBalloons(count=14){
  for(let i=0;i<count;i++){
    const b = document.createElement("div"); b.className = "balloon";
    b.style.left = Math.random()*100 + "vw";
    b.style.animationDuration = (8 + Math.random()*8) + "s";
    b.style.background = `radial-gradient(circle at 35% 35%, #fff7, transparent 40%), hsl(${Math.random()*360}, 90%, 65%)`;
    document.body.appendChild(b);
    setTimeout(()=> b.remove(), 16000);
  }
}
function floatHearts(count=12){
  for(let i=0;i<count;i++){
    const h = document.createElement("div"); h.className = "heart";
    h.style.left = Math.random()*100 + "vw";
    h.style.bottom = "-20px";
    h.style.animationDuration = (6 + Math.random()*6) + "s";
    document.body.appendChild(h);
    setTimeout(()=> h.remove(), 12000);
  }
}
balloonBtn.addEventListener("click", ()=>{ releaseBalloons(18); floatHearts(12); });

/* ===========================
   Fireworks + Confetti + Snow
   =========================== */
const particles = []; // unified pool: confetti, spark, snow
function burstConfetti(n=80, x=W/2, y=H*0.35){
  for(let i=0;i<n;i++){
    particles.push({
      kind:"conf",
      x, y,
      vx:(Math.random()-0.5)*6*DPR,
      vy:(Math.random()-1.2)*6*DPR,
      g:0.08*DPR,
      size:(2+Math.random()*3)*DPR,
      rot: Math.random()*Math.PI,
      hue: Math.random()*360,
      life: 120 + Math.random()*60
    });
  }
}
function firework(x, y){
  const count = 80; const speed = 3.2*DPR;
  for(let i=0;i<count;i++){
    const ang = (i/count)*Math.PI*2; const sp = speed*(.5+Math.random());
    particles.push({
      kind:"spark",
      x, y,
      vx: Math.cos(ang)*sp,
      vy: Math.sin(ang)*sp,
      g:0.02*DPR,
      size:(1.5+Math.random()*2)*DPR,
      hue: (Math.random()*360),
      life: 80 + Math.random()*40
    });
  }
}
function megaFireworks(){
  const bursts = 6;
  for(let i=0;i<bursts;i++) setTimeout(()=>firework(Math.random()*W, H*(.3+.4*Math.random())), i*220);
}
fireBtn.addEventListener("click", ()=> firework(Math.random()*W, H*(.3+.4*Math.random())) );

// gentle snowfall always-on (light)
function spawnSnow(){
  if(particles.length>600) return;
  particles.push({
    kind:"snow",
    x: Math.random()*W,
    y: -10*DPR,
    vx: (Math.random()-0.5)*0.4*DPR,
    vy: (0.3+Math.random()*0.6)*DPR,
    size: (0.8+Math.random()*1.4)*DPR,
    life: 400 + Math.random()*300
  });
}
setInterval(spawnSnow, 180);

/* Render loop */
function loop(){
  ctx.clearRect(0,0,W,H);
  for(let i=particles.length-1;i>=0;i--){
    const p = particles[i];
    p.life -= 1; if(p.life<0){ particles.splice(i,1); continue; }
    // physics
    if(p.kind!=="snow") p.vy += p.g || 0;
    p.x += p.vx; p.y += p.vy; p.rot = (p.rot||0) + 0.02;

    ctx.save();
    ctx.translate(p.x, p.y);
    if(p.kind==="conf"){
      ctx.rotate(p.rot);
      ctx.fillStyle = `hsl(${p.hue}, 90%, 60%)`;
      ctx.fillRect(-p.size, -p.size/2, p.size*2, p.size);
    } else if(p.kind==="spark"){
      const grad = ctx.createRadialGradient(0,0,0,0,0,p.size*4);
      grad.addColorStop(0, `hsla(${p.hue}, 100%, 70%, 1)`);
      grad.addColorStop(1, `hsla(${p.hue}, 100%, 70%, 0)`);
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0,0,p.size*4,0,Math.PI*2); ctx.fill();
    } else if(p.kind==="snow"){
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath(); ctx.arc(0,0,p.size*1.5,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }
  requestAnimationFrame(loop);
}
loop();

/* Ambient confetti sprinkles */
setInterval(()=>{
  if(particles.length<400) burstConfetti(10, Math.random()*W, H*0.2 + Math.random()*H*0.6);
}, 2200);

/* On load: some balloons + hearts to set the vibe */
addEventListener("load", ()=>{
  releaseBalloons(10);
  floatHearts(10);
});

/* Utility: BIG show when you hover/focus cake (optional) */
cake.addEventListener("pointerenter", ()=>{ /* could add glow if desired */ });

/* ===========================
   EXTRA: Fireworks on midnight
   =========================== */
