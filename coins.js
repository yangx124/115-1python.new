// 金幣數量和動畫設定，方便日後調整
const coinSettings = { comboReward: 30, rapidClickMs: 850, comboThreshold: 6, size: 42, duration: 2300 };
const canvas = document.createElement("canvas");
canvas.id = "coin-rain";
canvas.setAttribute("aria-hidden", "true");
document.body.append(canvas);
const ctx = canvas.getContext("2d");
let particles = [], raf = 0, total = 0;
let W = 0, H = 0;
function resizeCoins() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W*dpr; canvas.height = H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener("resize", resizeCoins);
resizeCoins();
function drawCoin(c, now) {
  const t = (now-c.start)/c.duration;
  if (t < 0 || t >= 1) return;
  const x = c.x*W + c.drift*t;
  const y = -c.size*2 + (H+c.size*4)*(0.24*t+0.76*t*t);
  const scale = Math.cos(c.phase+t*c.spin);
  const r = c.size/2;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(c.tilt + t*c.turn);
  ctx.globalAlpha = Math.min(1,t*12,(1-t)*10);
  if (window.coinModelFrames?.length) {
    const frames=window.coinModelFrames;
    const phase=((c.phase+t*c.spin)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
    const f=frames[Math.floor(phase/(Math.PI*2)*frames.length)];
    const side=c.size*1.27;
    ctx.drawImage(f,-side/2,-side/2,side,side);
    ctx.restore();return;
  }
  const face = Math.max(0.09, Math.abs(scale));
  ctx.scale(face,1);
  for(let i=5;i>=1;i--){
    ctx.beginPath(); ctx.arc(i/face,0,r,0,Math.PI*2);
    ctx.fillStyle = i%2 ? "#ad6a08" : "#e49a16"; ctx.fill();
  }
  const g=ctx.createLinearGradient(-r,-r,r,r);
  g.addColorStop(0,"#fff1a0");g.addColorStop(.35,"#ffcb24");g.addColorStop(.7,"#db8d0b");g.addColorStop(1,"#ffe366");
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=2;ctx.strokeStyle="#fff1a1";ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*.76,0,Math.PI*2);ctx.lineWidth=1.5;ctx.strokeStyle="#a96d09";ctx.stroke();
  ctx.font="bold "+r*1.26+"px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#915700";ctx.fillText("P",0,1);
  ctx.restore();
}
function tick(now){
  ctx.clearRect(0,0,W,H);
  particles=particles.filter(c=>now<c.start+c.duration);
  particles.forEach(c=>drawCoin(c,now));
  raf=particles.length?requestAnimationFrame(tick):0;
}
function rainCoins(n){
  const now=performance.now();
  for(let i=0;i<n;i++){
    particles.push({x:n===1 ? .45+Math.random()*.1 : .04+Math.random()*.92, drift:(Math.random()-.5)*W*.23,
      size:coinSettings.size*(.65+Math.random()*.75), start:now+Math.random()*400,
      duration:coinSettings.duration*(.65+Math.random()*.6),phase:Math.random()*6.28,
      spin:10+Math.random()*18, tilt:(Math.random()-.5)*2,turn:(Math.random()-.5)*5});
  }
  // 保留大量連點效果，同時避免手機負荷過大
  if(particles.length>850)particles=particles.slice(-850);
  if(!raf)raf=requestAnimationFrame(tick);
}
function rewardControls(choices, onRestart){
  const panel=document.createElement("div");
  panel.className="coin-controls";
  panel.innerHTML='<div class="coin-status"><span class="coin-icon">P</span><span>神父 P 的零用錢</span><strong id="coin-total" aria-live="polite"></strong><span id="coin-increase"></span><span id="coin-combo" class="combo-note">連點 0 / 6</span></div><div class="coin-actions"><button type="button" class="reward-btn">為神父P增加零用錢</button><button type="button" class="restart-btn">再評估一次 ↺</button></div>';
  const totalEl=panel.querySelector("#coin-total");
  const change=panel.querySelector("#coin-increase");
  totalEl.textContent=total.toLocaleString();
  const comboEl=panel.querySelector("#coin-combo");
  let lastClick=0, streak=0, resetTimer;
  comboEl.textContent="連點 0 / "+coinSettings.comboThreshold;
  panel.querySelector(".reward-btn").onclick=e=>{
    const now=performance.now();
    streak=now-lastClick<=coinSettings.rapidClickMs?streak+1:1;
    lastClick=now;
    let n=1;
    if(streak>=coinSettings.comboThreshold){
      n=coinSettings.comboReward;streak=0;
      comboEl.textContent="連點獎勵！";
    }else comboEl.textContent="連點 "+streak+" / "+coinSettings.comboThreshold;
    total+=n;totalEl.textContent=total.toLocaleString();change.textContent="+"+n;
    rainCoins(n);
    clearTimeout(resetTimer);
    resetTimer=setTimeout(()=>{streak=0;comboEl.textContent="連點 0 / "+coinSettings.comboThreshold;},coinSettings.rapidClickMs+100);
    change.animate([{transform:"translateY(6px)",opacity:0},{transform:"translateY(0)",opacity:1}],{duration:240});
  };
  panel.querySelector(".restart-btn").onclick=()=>{clearTimeout(resetTimer);onRestart();};
  choices.replaceChildren(panel);
}
