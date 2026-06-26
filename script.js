gsap.registerPlugin(ScrollTrigger);

/* ============ LOADER ============ */
window.addEventListener('load', () => {
  setTimeout(()=>{
    const loader = document.getElementById('loader');
    loader.style.opacity = 0;
    loader.style.visibility = 'hidden';
    setTimeout(()=> loader.remove(), 1000);
    playIntro();
  }, 1800);
});

function playIntro(){
  gsap.to('.hero-title .word', {
    opacity:1, y:0, rotateX:0, duration:1, ease:'back.out(1.7)', stagger:0.12
  });
  gsap.from('.hero-sub', {opacity:0, y:30, duration:1.3, delay:0.7, ease:'power3.out'});
  gsap.from('.scroll-indicator', {opacity:0, duration:1, delay:1.5});
}

/* ============ THREE.JS BACKGROUND ============ */
const canvas = document.getElementById('bgCanvas');
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.z = 30;

// ambient soft light
scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const pl = new THREE.PointLight(0xffd1e3, 1.2, 200);
pl.position.set(0,10,20);
scene.add(pl);

const group = new THREE.Group();
scene.add(group);

// Stars (sparkles)
const starGeo = new THREE.BufferGeometry();
const starCount = 420;
const starPos = new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){
  starPos[i*3] = (Math.random()-0.5)*120;
  starPos[i*3+1] = (Math.random()-0.5)*120;
  starPos[i*3+2] = (Math.random()-0.5)*80 - 10;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos,3));
const starMat = new THREE.PointsMaterial({color:0xfff0c8, size:0.5, transparent:true, opacity:0.8});
const stars = new THREE.Points(starGeo, starMat);
group.add(stars);

// floating heart-ish shapes using torus/sphere clusters as "roses" + cubes as "chocolate boxes"
function makeHeartMesh(scale, color){
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0, -0.6, -1.2, -0.6, -1.2, 0.3);
  shape.bezierCurveTo(-1.2, 1.2, 0, 1.6, 0, 2.4);
  shape.bezierCurveTo(0, 1.6, 1.2, 1.2, 1.2, 0.3);
  shape.bezierCurveTo(1.2, -0.6, 0, -0.6, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {depth:0.3, bevelEnabled:true, bevelSize:0.06, bevelThickness:0.06, steps:1});
  geo.center();
  const mat = new THREE.MeshStandardMaterial({color, roughness:0.4, metalness:0.2, transparent:true, opacity:0.85});
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(scale);
  return mesh;
}

const floaters = [];
const palette = [0xffd1e3, 0xffe07a, 0xff5fa2, 0xffd93d];
for(let i=0;i<34;i++){
  const h = makeHeartMesh(0.5+Math.random()*0.9, palette[i%palette.length]);
  h.position.set((Math.random()-0.5)*60, (Math.random()-0.5)*40, (Math.random()-0.5)*30-5);
  h.rotation.z = Math.PI;
  h.userData.speed = 0.2+Math.random()*0.4;
  h.userData.rotSpeed = (Math.random()-0.5)*0.01;
  h.userData.baseY = h.position.y;
  h.userData.offset = Math.random()*Math.PI*2;
  group.add(h);
  floaters.push(h);
}

// chocolate boxes (small cubes, brown/gold)
for(let i=0;i<10;i++){
  const geo = new THREE.BoxGeometry(1.4,1,1.4);
  const mat = new THREE.MeshStandardMaterial({color:0xff5fa2, roughness:0.5, metalness:0.3});
  const box = new THREE.Mesh(geo, mat);
  box.position.set((Math.random()-0.5)*55, (Math.random()-0.5)*35, (Math.random()-0.5)*25-8);
  box.userData.speed = 0.15+Math.random()*0.3;
  box.userData.rotSpeed = (Math.random()-0.5)*0.012;
  box.userData.baseY = box.position.y;
  box.userData.offset = Math.random()*Math.PI*2;
  group.add(box);
  floaters.push(box);

  const ribbonGeo = new THREE.BoxGeometry(1.42,0.18,1.42);
  const ribbonMat = new THREE.MeshStandardMaterial({color:0xffd93d, roughness:0.3, metalness:0.5});
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  box.add(ribbon);
}

let mouseX = 0, mouseY = 0;
window.addEventListener('mousemove', (e)=>{
  mouseX = (e.clientX/window.innerWidth - 0.5);
  mouseY = (e.clientY/window.innerHeight - 0.5);
  spawnHeart(e.clientX, e.clientY);
});
window.addEventListener('touchmove', (e)=>{
  if(e.touches[0]){
    mouseX = (e.touches[0].clientX/window.innerWidth - 0.5);
    mouseY = (e.touches[0].clientY/window.innerHeight - 0.5);
  }
}, {passive:true});

const clock = new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  floaters.forEach(f=>{
    f.position.y = f.userData.baseY + Math.sin(t*f.userData.speed + f.userData.offset)*2.2;
    f.rotation.y += f.userData.rotSpeed;
    f.rotation.x += f.userData.rotSpeed*0.5;
  });
  stars.rotation.y += 0.0006;

  // parallax
  camera.position.x += ( mouseX*8 - camera.position.x)*0.04;
  camera.position.y += ( -mouseY*6 - camera.position.y)*0.04;
  camera.lookAt(0,0,0);

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', ()=>{
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ============ MOUSE HEART PARTICLES ============ */
let lastSpawn = 0;
function spawnHeart(x,y){
  const now = performance.now();
  if(now - lastSpawn < 70) return;
  lastSpawn = now;
  const el = document.createElement('div');
  el.className = 'mouse-heart';
  el.textContent = Math.random()>0.5 ? '❤️' : '💕';
  el.style.left = (x + (Math.random()*16-8)) + 'px';
  el.style.top = (y + (Math.random()*16-8)) + 'px';
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 1500);
}

/* ============ SCROLL REVEALS ============ */
const revealTargets = [
  '#achCard', '#gaming .eyebrow', '#gaming .sec-title', '.game-card',
  '#sweet .sec-card', '#cookCard', '#reasons .eyebrow', '#reasons .sec-title', '.reason-card',
  '#music .eyebrow', '#music .sec-title', '.music-card', '.music-footer',
  '#easter .eyebrow', '#easter .sec-title', '#heartBtn', '#easterHint',
  '#letter .sec-card', '#signature p'
];
revealTargets.forEach(sel=>{
  document.querySelectorAll(sel).forEach((el, i)=>{
    gsap.fromTo(el, {opacity:0, y:36}, {
      opacity:1, y:0, duration:1, ease:'power2.out', delay:i*0.08,
      scrollTrigger:{ trigger:el, start:'top 85%' }
    });
  });
});

/* ============ CONFETTI on achievement ============ */
let confettiPlayed = false;
ScrollTrigger.create({
  trigger:'#achievement',
  start:'top 60%',
  onEnter:()=>{
    if(confettiPlayed) return;
    confettiPlayed = true;
    burstConfetti();
  }
});
function burstConfetti(){
  const card = document.getElementById('achCard');
  const colors = ['#ffd93d','#ff8fc4','#ffb627','#ffffff'];
  for(let i=0;i<40;i++){
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.background = colors[i%colors.length];
    piece.style.left = (50 + (Math.random()*60-30)) + '%';
    card.appendChild(piece);
    gsap.fromTo(piece, {y:-20, opacity:1, rotate:0}, {
      y: 260+Math.random()*120, x: (Math.random()-0.5)*200, rotate: Math.random()*720,
      opacity:0, duration:2+Math.random()*1.4, ease:'power1.in', delay:Math.random()*0.4,
      onComplete:()=>piece.remove()
    });
  }
}

/* ============ STEAM on cooking section ============ */
ScrollTrigger.create({
  trigger:'#cooking',
  start:'top 60%',
  onEnter: spawnSteamLoop
});
let steamInterval;
function spawnSteamLoop(){
  if(steamInterval) return;
  const card = document.getElementById('cookCard');
  steamInterval = setInterval(()=>{
    const s = document.createElement('div');
    s.className = 'steam';
    s.style.left = (40+Math.random()*20) + '%';
    s.style.bottom = '10px';
    s.style.height = (40+Math.random()*30)+'px';
    card.appendChild(s);
    setTimeout(()=>s.remove(), 3200);
  }, 600);
}

/* ============ MUSIC: spin vinyl + lazy load iframe on play intent ============ */
document.querySelectorAll('.music-card').forEach(card=>{
  const vinyl = card.querySelector('[data-vinyl]');
  const iframe = card.querySelector('[data-yt]');
  let loaded = false;
  function load(){
    if(loaded) return;
    loaded = true;
    iframe.src = iframe.dataset.src + '?enablejsapi=1';
  }
  card.addEventListener('mouseenter', load);
  card.addEventListener('click', load);
  card.addEventListener('mouseenter', ()=> vinyl.classList.add('spin'));
  card.addEventListener('mouseleave', ()=> vinyl.classList.remove('spin'));
});

/* ============ CURSOR GLOW TRAIL ============ */
const glow = document.createElement('div');
glow.className = 'cursor-glow';
document.body.appendChild(glow);
window.addEventListener('mousemove', (e)=>{
  glow.style.left = e.clientX + 'px';
  glow.style.top = e.clientY + 'px';
});

/* ============ FALLING PETALS ============ */
const petalLayer = document.getElementById('petalLayer');
const petalEmoji = ['🌸','🌷','🌹','💮'];
function spawnPetal(){
  const p = document.createElement('div');
  p.className = 'petal';
  p.textContent = petalEmoji[Math.floor(Math.random()*petalEmoji.length)];
  const startX = Math.random()*window.innerWidth;
  const size = 14 + Math.random()*14;
  p.style.left = startX + 'px';
  p.style.fontSize = size + 'px';
  petalLayer.appendChild(p);
  const duration = 9 + Math.random()*8;
  const drift = (Math.random()-0.5)*220;
  gsap.to(p, {
    y: window.innerHeight + 80,
    x: drift,
    rotation: (Math.random()-0.5)*360,
    duration, ease:'none',
    onComplete: ()=> p.remove()
  });
  gsap.to(p, { opacity: 0.15+Math.random()*0.5, duration: duration*0.4, yoyo:true, repeat:1 });
}
setInterval(spawnPetal, 1200);
for(let i=0;i<4;i++) setTimeout(spawnPetal, i*300);

/* ============ ZOMBIE CARD SPARKLE ============ */
const zCard = document.getElementById('zombieCard');
if(zCard){
  zCard.addEventListener('mouseenter', ()=>{
    const r = zCard.getBoundingClientRect();
    for(let i=0;i<10;i++){
      const el = document.createElement('div');
      el.className = 'mouse-heart';
      el.style.fontSize = (14+Math.random()*12)+'px';
      el.textContent = ['🧟','💚','✨'][Math.floor(Math.random()*3)];
      el.style.left = (r.left + Math.random()*r.width) + 'px';
      el.style.top = (r.top + Math.random()*r.height) + 'px';
      document.body.appendChild(el);
      setTimeout(()=>el.remove(), 1500);
    }
  });
}

/* ============ TILT ON HOVER ============ */
document.querySelectorAll('.tilt').forEach(card=>{
  card.addEventListener('mousemove', (e)=>{
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left)/r.width - 0.5;
    const py = (e.clientY - r.top)/r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${px*10}deg) rotateX(${-py*10}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', ()=>{
    card.style.transform = 'perspective(900px) rotateY(0) rotateX(0) translateY(0)';
  });
});

/* ============ STATS PILL COUNT-UP ============ */
ScrollTrigger.create({
  trigger:'#stats', start:'top 85%',
  onEnter:()=>{
    gsap.fromTo('.stat-pill', {opacity:0, y:24, scale:0.9}, {opacity:1, y:0, scale:1, duration:0.7, stagger:0.12, ease:'back.out(1.6)'});
  }
});

/* ============ TAP-TO-REVEAL TEXT BUTTONS ============ */
document.querySelectorAll('.reveal-btn').forEach(btn=>{
  btn.dataset.label = btn.textContent;
  btn.addEventListener('click', ()=>{
    const target = document.getElementById(btn.dataset.reveal);
    if(!target) return;
    const showing = target.classList.toggle('shown');
    btn.textContent = showing ? '🤍 tap to hide' : btn.dataset.label;
  });
});

/* ============ FLIP REASON CARDS ============ */
document.querySelectorAll('[data-flip]').forEach(card=>{
  card.addEventListener('click', ()=> card.classList.toggle('flipped'));
});

/* ============ MINI GAME: CATCH MY HEARTS ============ */
(function(){
  const gameArea = document.getElementById('gameArea');
  const startOverlay = document.getElementById('gameStartOverlay');
  const resultOverlay = document.getElementById('gameResultOverlay');
  const startBtn = document.getElementById('startGameBtn');
  const replayBtn = document.getElementById('replayGameBtn');
  const scoreEl = document.getElementById('gameScore');
  const timeEl = document.getElementById('gameTime');
  const resultTitle = document.getElementById('gameResultTitle');
  const resultMsg = document.getElementById('gameResultMsg');

  let score = 0, timeLeft = 15, spawnTimer = null, countdownTimer = null, running = false;
  const emojis = ['❤️','💗','💕','💖'];

  function spawnHeart(){
    if(!running) return;
    const h = document.createElement('div');
    h.className = 'falling-heart';
    h.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    const areaW = gameArea.clientWidth;
    const x = 20 + Math.random()*(areaW-50);
    h.style.left = x + 'px';
    gameArea.appendChild(h);
    const duration = 2.4 + Math.random()*1.6;
    gsap.fromTo(h, {y:-30}, {
      y: gameArea.clientHeight + 30, duration, ease:'none',
      onComplete: ()=> h.remove()
    });
    h.addEventListener('click', ()=>{
      if(!running) return;
      score++;
      scoreEl.textContent = 'Score: ' + score;
      const plus = document.createElement('div');
      plus.className = 'pop-plus';
      plus.textContent = '+1';
      plus.style.left = h.style.left;
      plus.style.top = (h.getBoundingClientRect().top - gameArea.getBoundingClientRect().top) + 'px';
      gameArea.appendChild(plus);
      gsap.to(plus, {y:-30, opacity:0, duration:0.7, onComplete:()=>plus.remove()});
      gsap.killTweensOf(h);
      gsap.to(h, {scale:1.6, opacity:0, duration:0.25, onComplete:()=>h.remove()});
    });
  }

  function startGame(){
    score = 0; timeLeft = 15;
    scoreEl.textContent = 'Score: 0';
    timeEl.textContent = 'Time: 15';
    startOverlay.style.display = 'none';
    resultOverlay.style.display = 'none';
    running = true;
    gameArea.querySelectorAll('.falling-heart').forEach(h=>h.remove());
    spawnTimer = setInterval(spawnHeart, 480);
    countdownTimer = setInterval(()=>{
      timeLeft--;
      timeEl.textContent = 'Time: ' + timeLeft;
      if(timeLeft <= 0) endGame();
    }, 1000);
  }

  function endGame(){
    running = false;
    clearInterval(spawnTimer);
    clearInterval(countdownTimer);
    gameArea.querySelectorAll('.falling-heart').forEach(h=>{ gsap.killTweensOf(h); h.remove(); });
    let title, msg;
    if(score >= 16){
      title = 'Heart Catching Champion 👑';
      msg = "You caught basically all of them... kind of like how easily you caught mine.";
    } else if(score >= 8){
      title = 'Pretty Good Catch 💛';
      msg = "Not bad at all. Still not as fast as the day you caught my attention for good.";
    } else {
      title = "It's Okay, You Already Won";
      msg = "You didn't catch many hearts here, but don't worry, you already caught the one that matters. ❤️";
    }
    resultTitle.textContent = title + '  (Score: ' + score + ')';
    resultMsg.textContent = msg;
    resultOverlay.style.display = 'flex';
  }

  startBtn.addEventListener('click', startGame);
  replayBtn.addEventListener('click', startGame);
})();

let tapCount = 0;
const heartBtn = document.getElementById('heartBtn');
const reveal = document.getElementById('easterReveal');
const hint = document.getElementById('easterHint');
heartBtn.addEventListener('click', ()=>{
  tapCount++;
  gsap.fromTo(heartBtn, {scale:1}, {scale:1.3, duration:0.18, yoyo:true, repeat:1, ease:'power1.inOut'});
  if(tapCount < 5){
    hint.textContent = `Tap the heart ${5-tapCount} more time${5-tapCount===1?'':'s'}...`;
  } else {
    hint.textContent = '❤️';
    reveal.classList.add('show');
    burstHeartsFromButton();
  }
});
function burstHeartsFromButton(){
  const rect = heartBtn.getBoundingClientRect();
  for(let i=0;i<24;i++){
    const el = document.createElement('div');
    el.className = 'mouse-heart';
    el.style.fontSize = (16+Math.random()*14)+'px';
    el.textContent = '❤️';
    el.style.left = (rect.left+rect.width/2 + (Math.random()*120-60)) + 'px';
    el.style.top = (rect.top+rect.height/2) + 'px';
    document.body.appendChild(el);
    setTimeout(()=>el.remove(), 1600);
  }
}

/* ============ ENDING SEQUENCE ============ */
const endingLines = [
  "30/37. Absolutely incredible.",
  "WildCraft adventures.",
  "Roblox memories.",
  "Countless sweet conversations.",
  "The world's cutest dumpling chef.",
  "Beautiful Vesta ❤️",
  "Thank you for making ordinary days feel special.",
  "❤️ Forever proud of you ❤️",
  "You'll Always Be My Favorite Person ❤️"
];
let endingPlayed = false;
ScrollTrigger.create({
  trigger:'#ending',
  start:'top 50%',
  onEnter:()=>{
    if(endingPlayed) return;
    endingPlayed = true;
    playEndingSequence();
  }
});
function playEndingSequence(){
  const el = document.getElementById('endLine');
  let i = 0;
  function showLine(){
    el.textContent = endingLines[i];
    gsap.fromTo(el, {opacity:0, y:20, scale:0.9}, {opacity:1, y:0, scale:1, duration:0.8, ease:'power2.out'});
    gsap.to(el, {opacity:0, y:-20, duration:0.8, delay:1.6, ease:'power2.in'});
    i++;
    if(i < endingLines.length){
      setTimeout(showLine, 2600);
    } else {
      setTimeout(()=>{
        document.getElementById('giftBox').classList.add('open');
        bloomFinale();
      }, 1200);
    }
  }
  showLine();
}
function bloomFinale(){
  for(let i=0;i<60;i++){
    setTimeout(()=>{
      const el = document.createElement('div');
      el.className = 'mouse-heart';
      el.style.fontSize = (12+Math.random()*18)+'px';
      el.textContent = ['❤️','🌹','🌷','✨'][Math.floor(Math.random()*4)];
      el.style.left = Math.random()*window.innerWidth + 'px';
      el.style.top = window.innerHeight + 'px';
      el.style.animation = 'none';
      document.body.appendChild(el);
      gsap.to(el, {y: -window.innerHeight - 100, x: (Math.random()-0.5)*120, opacity:0, duration:3+Math.random()*2, ease:'power1.out', onComplete:()=>el.remove()});
      gsap.set(el, {opacity:1});
    }, i*60);
  }
}
