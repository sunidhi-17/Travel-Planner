/* ============================================
   WANDERLUST LANDING — Interactive JS
   Particles, Typing, Scroll, 3D Tilt, Counters
   ============================================ */

// ── Utilities ──
const debounce=(fn,ms=200)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}};
const lerp=(a,b,t)=>a+(b-a)*t;

// ── Scroll Progress Bar ──
const progressBar=document.querySelector('.scroll-progress');
function updateProgress(){
  const h=document.documentElement.scrollHeight-window.innerHeight;
  const pct=h>0?(window.scrollY/h)*100:0;
  if(progressBar)progressBar.style.width=pct+'%';
}
window.addEventListener('scroll',updateProgress,{passive:true});

// ── Navbar Scroll Effect ──
const nav=document.querySelector('.nav');
function updateNav(){
  if(!nav)return;
  nav.classList.toggle('scrolled',window.scrollY>60);
}
window.addEventListener('scroll',updateNav,{passive:true});

// ── Smooth Scroll for Anchor Links ──
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    e.preventDefault();
    const target=document.querySelector(a.getAttribute('href'));
    if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
  });
});

// ── Intersection Observer — Reveal on Scroll ──
const revealObserver=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      // Stagger children
      const children=entry.target.querySelectorAll('[data-delay]');
      children.forEach(ch=>{
        const delay=ch.dataset.delay||0;
        setTimeout(()=>ch.classList.add('visible'),delay*1);
      });
    }
  });
},{threshold:0.15,rootMargin:'0px 0px -50px 0px'});

document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale').forEach(el=>{
  revealObserver.observe(el);
});

// ── Typing Animation ──
function typeWriter(el,text,speed=60){
  let i=0;
  el.textContent='';
  const cursor=document.createElement('span');
  cursor.className='typing-cursor';
  el.parentNode.appendChild(cursor);
  function type(){
    if(i<text.length){
      el.textContent+=text.charAt(i);
      i++;
      setTimeout(type,speed);
    }else{
      setTimeout(()=>{cursor.style.display='none'},2500);
    }
  }
  type();
}

// Trigger typing when hero is visible
const heroTitle=document.getElementById('hero-typed');
if(heroTitle){
  const fullText=heroTitle.dataset.text||heroTitle.textContent;
  heroTitle.textContent='';
  const heroObs=new IntersectionObserver((entries)=>{
    if(entries[0].isIntersecting){
      setTimeout(()=>typeWriter(heroTitle,fullText,55),600);
      heroObs.disconnect();
    }
  },{threshold:0.5});
  heroObs.observe(heroTitle);
}

// ── Animated Counters ──
function animateCounter(el,target,duration=1200){
  const start=performance.now();
  const step=now=>{
    const p=Math.min((now-start)/duration,1);
    const ease=1-(1-p)*(1-p); // ease-out quad
    el.textContent=Math.round(target*ease);
    if(p<1)requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counterObs=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const el=entry.target;
      const target=parseInt(el.dataset.target,10);
      if(!isNaN(target))animateCounter(el,target);
      counterObs.unobserve(el);
    }
  });
},{threshold:0.5});

document.querySelectorAll('[data-counter]').forEach(el=>counterObs.observe(el));

// ── 3D Tilt Effect on Feature Cards ──
document.querySelectorAll('.feature-card').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const rect=card.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width-.5;
    const y=(e.clientY-rect.top)/rect.height-.5;
    card.style.transform=`perspective(600px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave',()=>{
    card.style.transform='perspective(600px) rotateY(0) rotateX(0) translateY(0)';
  });
});

// ── Hero Canvas Particle System ──
(function initParticles(){
  const canvas=document.getElementById('hero-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  let particles=[];
  const COLORS=['rgba(13,148,136,.4)','rgba(249,115,22,.3)','rgba(245,158,11,.25)','rgba(244,63,94,.2)','rgba(255,255,255,.15)'];
  const COUNT=50;
  let mouse={x:-1000,y:-1000};

  function resize(){canvas.width=canvas.parentElement.offsetWidth;canvas.height=canvas.parentElement.offsetHeight;}

  function create(){
    return{
      x:Math.random()*canvas.width,
      y:Math.random()*canvas.height,
      r:Math.random()*20+3,
      vx:(Math.random()-.5)*.3,
      vy:-(Math.random()*.3+.08),
      color:COLORS[Math.floor(Math.random()*COLORS.length)],
      alpha:Math.random()*.5+.15
    };
  }

  function init(){resize();particles=Array.from({length:COUNT},create);}

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{
      p.x+=p.vx;p.y+=p.vy;
      // Mouse repulsion
      const dx=p.x-mouse.x,dy=p.y-mouse.y;
      const dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<120){
        const force=(120-dist)/120*.5;
        p.x+=dx/dist*force;
        p.y+=dy/dist*force;
      }
      if(p.y+p.r<0||p.x<-50||p.x>canvas.width+50)Object.assign(p,create(),{y:canvas.height+p.r});
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.color;
      ctx.globalAlpha=p.alpha;
      ctx.fill();
    });
    ctx.globalAlpha=1;
    requestAnimationFrame(draw);
  }

  canvas.parentElement.addEventListener('mousemove',e=>{
    const rect=canvas.getBoundingClientRect();
    mouse.x=e.clientX-rect.left;
    mouse.y=e.clientY-rect.top;
  });
  canvas.parentElement.addEventListener('mouseleave',()=>{mouse.x=-1000;mouse.y=-1000;});
  window.addEventListener('resize',debounce(resize,200));
  init();draw();
})();

// ── Login Form Interactions ──
const loginForm=document.getElementById('login-form');
if(loginForm){
  loginForm.addEventListener('submit',e=>{
    e.preventDefault();
    const btn=loginForm.querySelector('.btn-login');
    btn.textContent='Signing in...';
    btn.disabled=true;
    // Simulate login
    setTimeout(()=>{
      btn.textContent='Welcome! Redirecting...';
      setTimeout(()=>{window.location.href='app.html';},800);
    },1200);
  });
}

// Password visibility toggle
document.querySelectorAll('.toggle-pw').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const input=btn.parentElement.querySelector('input');
    const isPassword=input.type==='password';
    input.type=isPassword?'text':'password';
    btn.innerHTML=isPassword?
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>':
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  });
});

// ── Active Nav Link Highlight ──
const sections=document.querySelectorAll('.section[id]');
const navLinks=document.querySelectorAll('.nav-links a[href^="#"]');
const sectionObs=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const id=entry.target.id;
      navLinks.forEach(l=>{
        l.style.color=l.getAttribute('href')==='#'+id?'var(--teal-400)':'';
      });
    }
  });
},{threshold:0.4});
sections.forEach(s=>sectionObs.observe(s));
