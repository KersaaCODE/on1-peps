import './style.css';

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   GLOBAL BACKGROUND CANVAS
   â€” deep space starfield + slow aurora blobs
   renders once, fixed behind entire page
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
(function(){
  const c = document.getElementById('bg-canvas');
  if(!c) return;
  const ctx = c.getContext('2d');
  let W, H;

  function resize(){
    W = c.width  = window.innerWidth;
    H = c.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* â”€â”€ STARS â€” crisp, bright, clearly visible â”€â”€ */
  const STAR_COUNT = 250;
  const stars = Array.from({length: STAR_COUNT}, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.pow(Math.random(), 2.2) * 1.8 + 0.3,
    base_a: Math.random() * 0.6 + 0.4,
    flicker_speed: Math.random() * 0.0003 + 0.00008,
    flicker_phase: Math.random() * Math.PI * 2,
    color: Math.random() > 0.8
      ? `rgba(210,235,255,`
      : Math.random() > 0.5
        ? `rgba(180,220,250,`
        : `rgba(255,255,255,`,
  }));

  /* â”€â”€ AURORA â€” more vibrant, larger blobs hugging the edges â”€â”€ */
  const blobs = [
    { x:.1, y:.4, rx:.45, ry:.35, r:[25,85,140], spd:.000025, ph:0    },
    { x:.85, y:.6, rx:.4, ry:.3, r:[15, 65,110],  spd:.00002, ph:3.14 },
    { x:.5, y:.8, rx:.5, ry:.2, r:[10, 45,85], spd:.000015, ph:1.5 }
  ];

  /* â”€â”€ SHOOTING STARS â€” rare and slow â”€â”€ */
  const shoots = [];
  function spawnShoot(){
    shoots.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.4,
      len: 70 + Math.random() * 80,
      speed: 2.5 + Math.random() * 3,
      angle: Math.PI / 6 + (Math.random() - 0.5) * 0.2,
      life: 1,
      decay: 0.005 + Math.random() * 0.004,
    });
  }
  setInterval(spawnShoot, 7000 + Math.random() * 6000);

  let t = 0;

  function draw(){
    ctx.clearRect(0, 0, W, H);

    /* deep space base */
    ctx.fillStyle = '#020b14';
    ctx.fillRect(0, 0, W, H);

    /* â”€â”€ AURORA â”€â”€ */
    blobs.forEach(b => {
      const px = (b.x + Math.sin(t * b.spd * 1000 + b.ph) * 0.05) * W;
      const py = (b.y + Math.cos(t * b.spd * 820  + b.ph) * 0.04) * H;
      const rx = b.rx * W;
      const ry = b.ry * H;
      const maxR = Math.max(rx, ry);

      const g = ctx.createRadialGradient(px, py, 0, px, py, maxR);
      g.addColorStop(0,   `rgba(${b.r.join(',')}, 0.25)`);
      g.addColorStop(0.5, `rgba(${b.r.join(',')}, 0.08)`);
      g.addColorStop(1,   `rgba(${b.r.join(',')}, 0)`);

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(rx / maxR, ry / maxR);
      ctx.translate(-px, -py);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, maxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    /* â”€â”€ STARS â”€â”€ */
    const now = Date.now();
    stars.forEach(s => {
      const flicker = s.base_a * (0.8 + 0.2 * Math.sin(now * s.flicker_speed + s.flicker_phase));
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + flicker.toFixed(3) + ')';
      ctx.fill();
      if(s.r > 1.3){
        const glow = ctx.createRadialGradient(s.x*W, s.y*H, s.r*.5, s.x*W, s.y*H, s.r * 3.5);
        glow.addColorStop(0, s.color + (flicker * 0.4).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(s.x*W, s.y*H, s.r * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
      }
    });

    /* â”€â”€ SHOOTING STARS â”€â”€ */
    for(let i = shoots.length - 1; i >= 0; i--){
      const s = shoots[i];
      s.x += Math.cos(s.angle) * s.speed;
      s.y += Math.sin(s.angle) * s.speed;
      s.life -= s.decay;
      if(s.life <= 0){ shoots.splice(i, 1); continue; }

      const tx = s.x - Math.cos(s.angle) * s.len;
      const ty = s.y - Math.sin(s.angle) * s.len;
      const g = ctx.createLinearGradient(tx, ty, s.x, s.y);
      g.addColorStop(0, 'rgba(170,208,226,0)');
      g.addColorStop(1, `rgba(200,240,255,${(s.life * 0.6).toFixed(3)})`);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    t = Date.now();
    requestAnimationFrame(draw);
  }

  draw();
})();

/* â”€â”€ CURSOR â”€â”€ */
const cg = document.getElementById('cg');
if(cg) {
  document.addEventListener('mousemove', e => { 
    cg.style.left = e.clientX+'px'; 
    cg.style.top = e.clientY+'px'; 
  });
}

/* â”€â”€ MODAL LOGIC â”€â”€ */
document.addEventListener('DOMContentLoaded', () => {
  const btnAgree = document.getElementById('btnAgree');
  const btnDecline = document.getElementById('btnDecline');
  const mo = document.getElementById('mo');
  if(btnAgree && mo) {
    btnAgree.addEventListener('click', () => mo.style.display = 'none');
  }
  if(btnDecline) {
    btnDecline.addEventListener('click', () => window.location.href = 'https://www.google.com');
  }
});

/* â”€â”€ NAV â”€â”€ */
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  if(nav) nav.classList.toggle('scrolled', window.scrollY > 20);
});

/* â”€â”€ SCROLL REVEAL â”€â”€ */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); } });
}, {threshold: .1});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* â”€â”€ COUNTERS â”€â”€ */
function animCount(el){
  const target = parseInt(el.dataset.count);
  let s = 0; const dur = 2000;
  const step = ts => {
    if(!s) s = ts;
    const p = Math.min((ts-s)/dur, 1), e = 1-Math.pow(1-p, 4);
    el.childNodes[0].textContent = Math.round(e * target);
    if(p < 1) requestAnimationFrame(step); else el.childNodes[0].textContent = target;
  };
  requestAnimationFrame(step);
}
const statsBand = document.querySelector('.stats-band');
if(statsBand) {
  new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.querySelectorAll('[data-count]').forEach(animCount); } });
  }, {threshold: .3}).observe(statsBand);
}

/* â”€â”€ QUALITY BARS â”€â”€ */
const qualitySec = document.getElementById('quality');
if(qualitySec) {
  new IntersectionObserver(entries => {
    if(entries[0].isIntersecting) document.querySelectorAll('.bar-fill').forEach(f => f.style.width = f.dataset.w + '%');
  }, {threshold: .3}).observe(qualitySec);
}

/* â”€â”€ PARALLAX â”€â”€ */
const pImg = document.getElementById('parallaxImg');
window.addEventListener('scroll', () => {
  if(!pImg) return;
  const r = pImg.closest('.sc-img').getBoundingClientRect();
  pImg.style.transform = `translateY(${(r.top + r.height/2 - innerHeight/2) * .06}px) scale(1.08)`;
});

/* â”€â”€ FAQ â”€â”€ */
const faqList = document.getElementById('faqList');
if(faqList) {
  faqList.addEventListener('click', function(e){
    const item = e.target.closest('.faq-item'); if(!item) return;
    const open = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if(!open) item.classList.add('open');
  });
}

/* â”€â”€ HERO PHOTO ROTATOR â”€â”€ */
const heroImgs = [
  'https://leafy-lamington-23ec5f.netlify.app/On1%20Peps/BPC-157.png',
  'https://leafy-lamington-23ec5f.netlify.app/On1%20Peps/TB-500.png',
  'https://leafy-lamington-23ec5f.netlify.app/On1%20Peps/Semax.png',
  'https://leafy-lamington-23ec5f.netlify.app/On1%20Peps/NAD%2B.png',
];
const heroLabels = [
  ['BPC-157', '$54.99 Â· 5mg Vial'],
  ['TB-500',  '$59.99 Â· 5mg Vial'],
  ['Semax',   '$64.99 Â· 30mg Vial'],
  ['NAD+',    '$69.99 Â· 500mg Vial'],
];
const heroImg  = document.getElementById('heroImg');
const hbcEy    = document.getElementById('hbcEy');
const hbcTitle = document.getElementById('hbcTitle');
const dots     = document.querySelectorAll('.hbc-dot');
let idx = 0;

if(heroImg && hbcEy && hbcTitle && dots.length > 0) {
  setInterval(() => {
    idx = (idx + 1) % heroImgs.length;
    heroImg.style.transition = 'opacity 1s ease, transform 1.5s ease, filter 1s ease';
    heroImg.style.opacity = '0';
    heroImg.style.transform = 'scale(1.1)';
    heroImg.style.filter = 'drop-shadow(0 0 20px rgba(0,0,0,0))';
    
    setTimeout(() => {
      heroImg.src = heroImgs[idx];
      heroImg.style.opacity = '1';
      heroImg.style.transform = 'scale(1)';
      heroImg.style.filter = 'drop-shadow(0 0 40px rgba(0,0,0,0.8))';
      hbcEy.textContent    = `Featured Â· ${heroLabels[idx][0]}`;
      hbcTitle.textContent = heroLabels[idx][1];
      dots.forEach((d, i) => d.classList.toggle('on', i === idx));
    }, 1000);
  }, 7000);
}

// CART LOGIC
let cart = JSON.parse(localStorage.getItem("on1Cart")) || [];

function initCart() {
  const cartHTML = `
    <div class="cart-overlay" id="cartOverlay"></div>
    <div class="cart-drawer" id="cartDrawer">
      <div class="cart-header">
        <div class="cart-title">Your Cart</div>
        <button class="cart-close" id="cartClose">×</button>
      </div>
      <div class="cart-items" id="cartItems"></div>
      <div class="cart-footer">
        <div class="cart-total"><span>Total</span><span id="cartTotalDisplay">$0.00</span></div>
        <button class="btn-checkout" onclick="alert('Checkout flow would be initiated here.')">Secure Checkout</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", cartHTML);

  document.getElementById("cartOverlay").addEventListener("click", closeCart);
  document.getElementById("cartClose").addEventListener("click", closeCart);

  window.openCart = openCart;
  window.closeCart = closeCart;
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;

  renderCart();
}

function openCart() {
  document.getElementById("cartOverlay").classList.add("active");
  document.getElementById("cartDrawer").classList.add("active");
}
function closeCart() {
  document.getElementById("cartOverlay").classList.remove("active");
  document.getElementById("cartDrawer").classList.remove("active");
}

function addToCart(name, size, price, img) {
  cart.push({ id: Date.now(), name, size, price, img });
  localStorage.setItem("on1Cart", JSON.stringify(cart));
  renderCart();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  localStorage.setItem("on1Cart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const itemsContainer = document.getElementById("cartItems");
  const countDisplays = document.querySelectorAll(".cart-count");
  const totalDisplay = document.getElementById("cartTotalDisplay");
  
  countDisplays.forEach(el => el.textContent = cart.length);
  
  if(cart.length === 0) {
    itemsContainer.innerHTML = `<div class="cart-empty">Your cart is empty.</div>`;
    totalDisplay.textContent = "$0.00";
    return;
  }

  let total = 0;
  itemsContainer.innerHTML = cart.map(item => {
    const numPrice = parseFloat(item.price.replace("$", "").replace(",", ""));
    total += numPrice;
    return `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img" onerror="this.onerror=null;this.src='https://leafy-lamington-23ec5f.netlify.app/On1%20Peps/BPC-157.png';">
        <div class="cart-item-details">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-size">${item.size}</div>
          <div class="cart-item-price">${item.price}</div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${item.id})">×</button>
      </div>
    `;
  }).join("");
  
  totalDisplay.textContent = "$" + total.toFixed(2);
}

document.addEventListener("DOMContentLoaded", initCart);



