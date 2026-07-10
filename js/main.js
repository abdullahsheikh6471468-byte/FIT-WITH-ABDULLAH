/* ============================================================
   main.js — Navigation, animations, sliders, content injection
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initHeaderScroll();
  initMobileMenu();
  initSmoothNavActive();
  initScrollReveal();
  initCounters();
  initRipple();
  initBeforeAfterSlider();
  initExerciseLibrary();
  initFitnessGuide();
  initTestimonialSlider();
  initFAQ();
  initCalculators();
  initProgressTracker();
  initDietForm();
  initWorkoutForm();
  initContactForm();
  initEmailJS();
  document.getElementById('footerYear').textContent = new Date().getFullYear();
});

/* ---------- Loader ---------- */
function initLoader(){
  const loader = document.getElementById('loader');
  if(!loader) return;

  function hideLoader(){
    loader.classList.add('hidden');
    setTimeout(() => { loader.style.display = 'none'; }, 650);
  }

  window.addEventListener('load', () => setTimeout(hideLoader, 300));
  // Hard fallback in case 'load' never fires (slow/blocked third-party resources)
  setTimeout(hideLoader, 1800);
}

/* ---------- Header scroll behavior ---------- */
function initHeaderScroll(){
  const header = document.getElementById('site-header');
  let lastY = window.scrollY;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    if(y > lastY && y > 200){ header.classList.add('hide'); }
    else{ header.classList.remove('hide'); }
    lastY = y;
  }, { passive: true });
}

/* ---------- Mobile menu ---------- */
function initMobileMenu(){
  const burger = document.getElementById('burgerBtn');
  const menu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    menu.classList.toggle('open');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    menu.classList.remove('open');
  }));
}

/* ---------- Active nav link (multi-page: highlight link matching current file) ---------- */
function initSmoothNavActive(){
  // Active class is already applied server-side per page during generation.
  // This just keeps it in sync if the class is missing for any reason.
  const current = (window.location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-menu a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if(href === current || (current === '' && href === 'index.html')){
      link.classList.add('active');
    }
  });
}

/* ---------- Scroll reveal ---------- */
function initScrollReveal(){
  const els = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => observer.observe(el));
}

/* ---------- Animated counters ---------- */
function initCounters(){
  const counters = document.querySelectorAll('.counter');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

function animateCounter(el){
  const target = +el.dataset.target;
  const duration = 1600;
  const start = performance.now();

  function tick(now){
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if(progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

/* ---------- Button ripple ---------- */
function initRipple(){
  document.querySelectorAll('[data-ripple]').forEach(btn => {
    btn.addEventListener('click', function(e){
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = (e.clientX - rect.left) + 'px';
      ripple.style.top = (e.clientY - rect.top) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });
}

/* ---------- Contact Form -> WhatsApp ---------- */
function initContactForm(){
  const form = document.getElementById('contactForm');
  if(!form) return;

  const WA_NUMBER = "923330480775"; // country code + number, no + or leading 0

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = document.getElementById('cName').value.trim();
    const email   = document.getElementById('cEmail').value.trim();
    const phone   = document.getElementById('cPhone').value.trim();
    const goal    = document.getElementById('cGoal').value;
    const message = document.getElementById('cMessage').value.trim();

    if(!name || !email || !message){
      showToast('Please fill in your name, email and message.');
      return;
    }

    const lines = [
      `Hi Abdullah, I'm ${name}.`,
      `Goal: ${goal}`,
      `Email: ${email}`
    ];
    if(phone) lines.push(`Phone: ${phone}`);
    lines.push(`Message: ${message}`);

    const waText = encodeURIComponent(lines.join('\n'));
    const waUrl = `https://wa.me/${WA_NUMBER}?text=${waText}`;

    const status = document.getElementById('contactStatus');
    if(status) status.textContent = 'Opening WhatsApp…';

    window.open(waUrl, '_blank', 'noopener');
    showToast('✅ Opening WhatsApp with your message');

    form.reset();
  });
}

/* ---------- Toast ---------- */
let toastTimeout;
function showToast(message){
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* ---------- Before / After Slider ---------- */
function initBeforeAfterSlider(){
  const wrap = document.getElementById('transformSlider');
  const handle = document.getElementById('tsHandle');
  const after = document.getElementById('tsAfterImg');
  if(!wrap) return;

  let dragging = false;

  function setPos(clientX){
    const rect = wrap.getBoundingClientRect();
    let pct = ((clientX - rect.left) / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    after.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = pct + '%';
  }

  handle.addEventListener('mousedown', () => dragging = true);
  window.addEventListener('mouseup', () => dragging = false);
  window.addEventListener('mousemove', (e) => { if(dragging) setPos(e.clientX); });

  handle.addEventListener('touchstart', () => dragging = true, { passive: true });
  window.addEventListener('touchend', () => dragging = false);
  window.addEventListener('touchmove', (e) => { if(dragging) setPos(e.touches[0].clientX); }, { passive: true });

  wrap.addEventListener('click', (e) => { if(e.target === handle) return; setPos(e.clientX); });
}

/* ---------- Exercise Library ---------- */
const EXERCISE_LIBRARY_DATA = [
  { name:'Bench Press', target:'Chest, Triceps', desc:'A compound press that builds pushing strength and chest mass.', mistake:'Bouncing the bar off the chest instead of controlling it.' },
  { name:'Chest Press Machine', target:'Chest', desc:'A guided alternative to the bench press, great for beginners learning the pressing motion.', mistake:'Using a seat height that misaligns handles with the chest.' },
  { name:'Lat Pulldown', target:'Back, Biceps', desc:'Builds the width of the back by training a vertical pulling motion.', mistake:'Using momentum by leaning back excessively.' },
  { name:'Leg Press', target:'Quads, Glutes', desc:'A safer alternative to squats for building leg strength and size.', mistake:'Locking the knees out fully at the top of each rep.' },
  { name:'Cable Row', target:'Back', desc:'Targets the mid-back with a horizontal pulling motion.', mistake:'Rounding the lower back to pull extra weight.' },
  { name:'Shoulder Press', target:'Shoulders, Triceps', desc:'Builds overhead pressing strength and shoulder size.', mistake:'Arching the lower back to press past sticking points.' },
  { name:'Squat', target:'Quads, Glutes, Core', desc:'The foundational lower-body movement for strength and muscle.', mistake:'Letting the knees cave inward during the descent.' },
  { name:'Deadlift', target:'Back, Glutes, Hamstrings', desc:'A full posterior-chain movement that builds total-body strength.', mistake:'Rounding the back instead of hinging at the hips.' },
  { name:'Leg Extension', target:'Quads', desc:'An isolation movement that directly targets the quadriceps.', mistake:'Using too much weight and swinging the pad up.' },
  { name:'Leg Curl', target:'Hamstrings', desc:'Isolates the hamstrings through a controlled curling motion.', mistake:'Lifting the hips off the pad during the movement.' },
  { name:'Bicep Curl', target:'Biceps', desc:'A classic isolation exercise for building arm size.', mistake:'Swinging the torso to generate momentum.' },
  { name:'Tricep Pushdown', target:'Triceps', desc:'Isolates the triceps using a cable stack for constant tension.', mistake:'Letting the elbows drift away from the body.' },
  { name:'Hammer Curl', target:'Biceps, Forearms', desc:'A neutral-grip curl variation that also builds forearm strength.', mistake:'Using too heavy a weight and losing wrist control.' },
  { name:'Cable Fly', target:'Chest', desc:'Isolates the chest through a wide arcing motion.', mistake:'Bending the elbows too much, turning it into a press.' },
  { name:'Push-ups', target:'Chest, Triceps, Core', desc:'A bodyweight staple that builds pressing strength anywhere.', mistake:'Letting the hips sag or pike up.' },
  { name:'Pull-ups', target:'Back, Biceps', desc:'One of the best bodyweight back builders there is.', mistake:'Using only half the range of motion.' },
  { name:'Crunches', target:'Abs', desc:'A core isolation move that targets the upper abdominals.', mistake:'Pulling on the neck instead of using the abs to curl up.' },
  { name:'Plank', target:'Core', desc:'A static hold that builds core stability and endurance.', mistake:'Letting the hips drop or rise out of a straight line.' },
];

function initExerciseLibrary(){
  const grid = document.getElementById('exerciseLibraryGrid');
  if(!grid) return;

  grid.innerHTML = EXERCISE_LIBRARY_DATA.map(ex => `
    <div class="exercise-card card reveal">
      <div class="exc-visual">${genericExerciseSVG()}</div>
      <div class="exc-body">
        <h4>${ex.name}</h4>
        <div class="exc-target">${ex.target}</div>
        <p>${ex.desc}</p>
        <div class="exc-mistake">⚠ ${ex.mistake}</div>
        <div class="video-placeholder">▶ Video coming soon</div>
      </div>
    </div>
  `).join('');

  // re-run reveal observer for newly injected cards
  initScrollReveal();
}

function genericExerciseSVG(){
  return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="10" cy="32" r="5"/>
    <circle cx="54" cy="32" r="5"/>
    <line x1="15" y1="32" x2="49" y2="32"/>
    <line x1="22" y1="24" x2="22" y2="40"/>
    <line x1="42" y1="24" x2="42" y2="40"/>
  </svg>`;
}

/* ---------- Fitness Guide ---------- */
const GUIDE_TOPICS = [
  { icon:'🥩', title:'What Is Protein?', preview:'The macronutrient responsible for repairing and building muscle tissue.', full:'Protein is made of amino acids that repair muscle fibers broken down during training. Beginners should aim for roughly 1.6–2.2g per kilogram of bodyweight daily from sources like eggs, chicken, lentils, and dairy.', video:'https://www.youtube.com/results?search_query=what+is+protein+for+muscle+building+beginners' },
  { icon:'⚡', title:'What Is Creatine?', preview:'One of the most researched and effective supplements for strength.', full:'Creatine monohydrate helps regenerate ATP, your muscles\' primary energy source, improving strength and power output. A typical dose is 3-5g daily, and it\'s safe for long-term use in healthy individuals.', video:'https://www.youtube.com/results?search_query=creatine+monohydrate+explained+beginners' },
  { icon:'💊', title:'Should Beginners Take Supplements?', preview:'Supplements support a good diet — they don\'t replace one.', full:'Whole foods should always come first. Once your diet and training are consistent, a whey protein powder and creatine are the two most evidence-backed additions for most beginners.', video:'https://www.youtube.com/results?search_query=do+beginners+need+supplements+gym' },
  { icon:'💧', title:'How Much Water?', preview:'Hydration affects strength, recovery and focus.', full:'A general guideline is 30-45ml of water per kilogram of bodyweight daily, increasing on training days. Use the Water Calculator above for a number tailored to you.', video:'https://www.youtube.com/results?search_query=how+much+water+should+you+drink+daily+for+gym' },
  { icon:'😴', title:'How Much Sleep?', preview:'Muscle grows during recovery, not during the workout itself.', full:'Aim for 7-9 hours of quality sleep per night. Poor sleep raises cortisol, impairs recovery, and can stall both fat loss and muscle growth regardless of how good your training is.', video:'https://www.youtube.com/results?search_query=sleep+and+muscle+recovery+explained' },
  { icon:'⚖️', title:'Bulking vs Cutting', preview:'Two opposite strategies for building muscle or losing fat.', full:'Bulking means eating in a calorie surplus to build muscle, often gaining some fat too. Cutting means eating in a deficit to lose fat while preserving as much muscle as possible. Beginners can often do both simultaneously — known as body recomposition.', video:'https://www.youtube.com/results?search_query=bulking+vs+cutting+explained+beginners' },
  { icon:'🔢', title:'Calories Explained', preview:'The foundation of every fat loss or muscle gain goal.', full:'Calories are units of energy. Eat more than you burn to gain weight, less to lose it. Use the Maintenance Calorie Calculator above to find your baseline, then adjust based on your goal.', video:'https://www.youtube.com/results?search_query=calories+explained+for+beginners+fitness' },
  { icon:'🍗', title:'Macros Explained', preview:'Protein, carbs and fats — the three building blocks of your diet.', full:'Protein repairs muscle, carbohydrates fuel training and daily activity, and fats support hormone production. Balancing all three, not just counting total calories, leads to better body composition results.', video:'https://www.youtube.com/results?search_query=macros+explained+protein+carbs+fats' },
  { icon:'📈', title:'Progressive Overload', preview:'The single most important principle for long-term growth.', full:'To keep building muscle and strength, you must gradually increase the demands placed on your muscles — through more weight, more reps, or more sets over time.', video:'https://www.youtube.com/results?search_query=progressive+overload+explained' },
  { icon:'🔥', title:'Warm-Up', preview:'Prepares your body and reduces injury risk.', full:'Spend 5-10 minutes on light cardio and dynamic stretching, followed by 1-2 lighter warm-up sets of your first exercise before working weights.', video:'https://www.youtube.com/results?search_query=proper+gym+warm+up+routine+beginners' },
  { icon:'🤸', title:'Stretching', preview:'Improves flexibility and long-term joint health.', full:'Dynamic stretches before training prepare muscles for movement, while static stretches after training can improve flexibility and aid recovery.', video:'https://www.youtube.com/results?search_query=stretching+routine+for+gym+beginners' },
  { icon:'🏃', title:'Cardio', preview:'Supports heart health and can accelerate fat loss.', full:'2-3 sessions of 20-30 minutes of moderate cardio per week supports fat loss and cardiovascular health without interfering with strength gains.', video:'https://www.youtube.com/results?search_query=best+cardio+for+fat+loss+beginners' },
  { icon:'🛌', title:'Recovery', preview:'What happens between workouts matters as much as the workout.', full:'Recovery includes sleep, nutrition, hydration, and rest days. Without it, training stimulus can\'t translate into actual muscle growth or strength gains.', video:'https://www.youtube.com/results?search_query=muscle+recovery+tips+for+gym+beginners' },
];

function initFitnessGuide(){
  const grid = document.getElementById('guideGrid');
  if(!grid) return;

  grid.innerHTML = GUIDE_TOPICS.map((topic, i) => `
    <div class="guide-card card reveal">
      <div class="gc-top">
        <div class="gc-icon">${topic.icon}</div>
      </div>
      <h4>${topic.title}</h4>
      <div class="gc-preview">${topic.preview}</div>
      <div class="gc-full">
        <p>${topic.full}</p>
        <a href="${topic.video}" target="_blank" rel="noopener" class="gc-video-link" onclick="event.stopPropagation()">▶ Watch on YouTube</a>
      </div>
      <div class="gc-toggle">Read More <svg width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="2"/></svg></div>
    </div>
  `).join('');

  grid.querySelectorAll('.guide-card').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('open'));
  });

  initScrollReveal();
}

/* ---------- Testimonial Slider ---------- */
function initTestimonialSlider(){
  const track = document.getElementById('testiTrack');
  const navEl = document.getElementById('testiNav');
  if(!track) return;
  const slides = track.querySelectorAll('.testi-slide');
  let index = 0;

  navEl.innerHTML = Array.from(slides).map((_, i) => `<div class="testi-dot ${i===0?'active':''}" data-i="${i}"></div>`).join('');
  const dots = navEl.querySelectorAll('.testi-dot');

  function goTo(i){
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('active', di === index));
  }

  dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.i)));
  document.getElementById('testiPrev').addEventListener('click', () => goTo(index - 1));
  document.getElementById('testiNext').addEventListener('click', () => goTo(index + 1));

  let autoplay = setInterval(() => goTo(index + 1), 5500);
  track.closest('.testi-slider').addEventListener('mouseenter', () => clearInterval(autoplay));
  track.closest('.testi-slider').addEventListener('mouseleave', () => autoplay = setInterval(() => goTo(index + 1), 5500));
}

/* ---------- FAQ Accordion ---------- */
function initFAQ(){
  document.querySelectorAll('.faq-item').forEach(item => {
    const answer = item.querySelector('.faq-a');
    if(item.classList.contains('open')) answer.style.maxHeight = answer.scrollHeight + 'px';

    item.querySelector('.faq-q').addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-a').style.maxHeight = null;
      });
      if(!isOpen){
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}
