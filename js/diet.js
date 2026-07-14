/* ============================================================
   diet.js — Diet Planner: multi-step form, plan generation, PDF
   ============================================================ */

const dietState = {
  step: 1,
  totalSteps: 5,
  data: { gender:null, age:null, height:null, weight:null, goal:null, activity:null, gymDays:3, budget:null, foodPref:null, allergies:'', email:'' }
};
let lastDietPlan = null;

/* ---------- Food Database (realistic Pakistani foods) ---------- */
const FOOD_DB = {
  breakfast: {
    vegetarian: [
      { name: 'Oats with milk, banana & peanut butter', cal: 420, protein: 16 },
      { name: 'Paratha (1) with curd & honey', cal: 380, protein: 10 },
      { name: 'Vegetable daliya (broken wheat) with milk', cal: 350, protein: 11 },
      { name: 'Besan cheela with mint chutney', cal: 320, protein: 14 },
    ],
    non_vegetarian: [
      { name: '3 boiled eggs with 2 multigrain toast', cal: 420, protein: 26 },
      { name: 'Egg paratha with curd', cal: 460, protein: 20 },
      { name: 'Omelette (3 eggs) with vegetables & roti', cal: 430, protein: 24 },
      { name: 'Chicken sausage & 2 eggs with toast', cal: 480, protein: 28 },
    ],
    pakistani_traditional: [
      { name: 'Boiled eggs (3) with roti & chana', cal: 420, protein: 24 },
      { name: 'Oats (250g) with milk, dates & almonds', cal: 400, protein: 15 },
      { name: 'Omelette (3 eggs) with roti & sautéed vegetables', cal: 430, protein: 24 },
      { name: 'Daliya with milk & dates', cal: 360, protein: 10 },
    ]
  },
  lunch: {
    vegetarian: [
      { name: 'Daal chawal (lentils & rice) with salad', cal: 520, protein: 20 },
      { name: 'Mixed vegetable curry with 2 roti', cal: 480, protein: 14 },
      { name: 'Chana masala with brown rice', cal: 540, protein: 22 },
      { name: 'Palak paneer with 2 roti', cal: 560, protein: 24 },
    ],
    non_vegetarian: [
      { name: 'Grilled chicken breast, rice & salad', cal: 560, protein: 42 },
      { name: 'Chicken karahi (light oil) with 2 roti', cal: 620, protein: 38 },
      { name: 'Fish curry with brown rice', cal: 540, protein: 36 },
      { name: 'Chicken & vegetable stir fry with rice', cal: 580, protein: 40 },
    ],
    pakistani_traditional: [
      { name: 'Chicken biryani (moderate portion) with raita', cal: 650, protein: 32 },
      { name: 'Daal gosht with roti', cal: 600, protein: 34 },
      { name: 'Chicken pulao with salad', cal: 620, protein: 30 },
      { name: 'Seekh kabab with roti & salad', cal: 580, protein: 34 },
    ]
  },
  dinner: {
    vegetarian: [
      { name: 'Lentil soup with grilled vegetables', cal: 380, protein: 18 },
      { name: 'Vegetable khichdi with curd', cal: 420, protein: 16 },
      { name: 'Paneer bhurji with 1 roti', cal: 440, protein: 22 },
      { name: 'Mixed bean curry with salad', cal: 400, protein: 20 },
    ],
    non_vegetarian: [
      { name: 'Grilled chicken with steamed vegetables', cal: 420, protein: 40 },
      { name: 'Fish fillet with salad & 1 roti', cal: 400, protein: 34 },
      { name: 'Chicken tikka with salad', cal: 440, protein: 38 },
      { name: 'Egg white curry with 1 roti', cal: 360, protein: 30 },
    ],
    pakistani_traditional: [
      { name: 'Chicken shorba with 1 roti', cal: 380, protein: 28 },
      { name: 'Grilled chicken tikka with salad', cal: 430, protein: 38 },
      { name: 'Daal with 1 roti & salad', cal: 400, protein: 18 },
      { name: 'Chicken sabzi with brown rice', cal: 450, protein: 32 },
    ]
  },
  snacks: {
    vegetarian: [
      { name: 'Roasted chana + 1 banana', cal: 220, protein: 9 },
      { name: 'Mixed dry fruits (almonds, walnuts, dates)', cal: 240, protein: 6 },
      { name: 'Fruit chaat with curd', cal: 200, protein: 6 },
      { name: 'Peanut butter on 2 rice cakes', cal: 260, protein: 8 },
    ],
    non_vegetarian: [
      { name: 'Boiled egg (2) + apple', cal: 240, protein: 14 },
      { name: 'Greek-style curd with honey', cal: 200, protein: 12 },
      { name: 'Chicken chunks (small bowl) + salad', cal: 220, protein: 20 },
      { name: 'Protein shake (milk-based) + banana', cal: 280, protein: 22 },
    ],
    pakistani_traditional: [
      { name: 'Lassi (unsweetened) + dates', cal: 260, protein: 8 },
      { name: 'Roasted makhana (fox nuts)', cal: 180, protein: 5 },
      { name: 'Fruit chaat with chaat masala', cal: 190, protein: 3 },
      { name: 'Chana chaat', cal: 230, protein: 10 },
    ]
  }
};

const ALLERGY_KEYWORDS = {
  peanuts: ['peanut'],
  peanut: ['peanut'],
  lactose: ['milk', 'curd', 'paneer', 'lassi', 'cheela'],
  dairy: ['milk', 'curd', 'paneer', 'lassi', 'cheese'],
  gluten: ['roti', 'paratha', 'toast', 'sheermal', 'puri'],
  eggs: ['egg', 'omelette', 'anda'],
  egg: ['egg', 'omelette', 'anda'],
  fish: ['fish'],
  nuts: ['almonds', 'walnuts', 'dry fruits', 'makhana'],
};

function filterByAllergies(items, allergiesStr){
  if(!allergiesStr) return items;
  const allergies = allergiesStr.toLowerCase().split(',').map(a => a.trim()).filter(Boolean);
  if(allergies.length === 0) return items;

  let keywords = [];
  allergies.forEach(a => {
    if(ALLERGY_KEYWORDS[a]) keywords = keywords.concat(ALLERGY_KEYWORDS[a]);
    else keywords.push(a);
  });

  const filtered = items.filter(item => !keywords.some(k => item.name.toLowerCase().includes(k)));
  return filtered.length > 0 ? filtered : items; // fallback: don't return empty
}

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

function goalCalorieAdjustment(goal){
  switch(goal){
    case 'lose_fat': return -500;
    case 'weight_gain': return 500;
    case 'build_muscle': return 300;
    case 'gain_strength': return 250;
    case 'improve_fitness': return -150;
    default: return 0;
  }
}
function goalProteinPerKg(goal){
  switch(goal){
    case 'lose_fat': return 2.2;
    case 'build_muscle': return 2.0;
    case 'gain_strength': return 2.0;
    case 'weight_gain': return 1.8;
    default: return 1.7;
  }
}

/** Base TDEE multiplier from daily routine (job/lifestyle), same scale as the site's standalone calorie calculator */
function routineActivityFactor(routine){
  switch(routine){
    case 'sedentary': return 1.2;
    case 'light': return 1.375;
    case 'moderate': return 1.55;
    case 'active': return 1.725;
    default: return 1.375;
  }
}

/** Extra calories burned from structured gym/training days, added on top of the daily routine — 0 for people who don't train */
function gymDaysBonus(gymDays){
  if(!gymDays || gymDays <= 0) return 0;
  if(gymDays <= 2) return 0.05;
  if(gymDays <= 4) return 0.10;
  return 0.15;
}

function generateDietPlan(data){
  const activityFactor = Math.min(1.9, routineActivityFactor(data.activity) + gymDaysBonus(data.gymDays));
  const maintenance = calcMaintenanceCalories(data.gender, data.age, data.height, data.weight, activityFactor);
  const targetCalories = Math.max(1200, maintenance + goalCalorieAdjustment(data.goal));
  const targetProtein = calcProteinNeeds(data.weight, goalProteinPerKg(data.goal));
  const waterLitres = calcWaterIntake(data.weight, 0.035);

  const notes = [];
  if((data.goal === 'build_muscle' || data.goal === 'gain_strength') && (!data.gymDays || data.gymDays === 0)){
    notes.push("You picked Build Muscle / Gain Strength but selected no gym days. Diet alone won't build muscle or strength — you'll need resistance training too. Check out the Workout Planner, even a home bodyweight routine will help.");
  }

  const pref = data.foodPref || 'pakistani_traditional';

  const pools = {
    breakfast: filterByAllergies(FOOD_DB.breakfast[pref] || FOOD_DB.breakfast.pakistani_traditional, data.allergies),
    lunch: filterByAllergies(FOOD_DB.lunch[pref] || FOOD_DB.lunch.pakistani_traditional, data.allergies),
    dinner: filterByAllergies(FOOD_DB.dinner[pref] || FOOD_DB.dinner.pakistani_traditional, data.allergies),
    snacks: filterByAllergies(FOOD_DB.snacks[pref] || FOOD_DB.snacks.pakistani_traditional, data.allergies),
  };

  const days = DAYS.map((dayName, i) => {
    const b = pools.breakfast[i % pools.breakfast.length];
    const l = pools.lunch[i % pools.lunch.length];
    const d = pools.dinner[i % pools.dinner.length];
    const s = pools.snacks[i % pools.snacks.length];

    const totalCal = b.cal + l.cal + d.cal + s.cal;
    const totalProtein = b.protein + l.protein + d.protein + s.protein;

    return {
      day: dayName,
      meals: { breakfast: b, lunch: l, dinner: d, snacks: s },
      totalCal, totalProtein
    };
  });

  return {
    targetCalories, targetProtein, waterLitres, maintenance, notes,
    days
  };
}

/* ---------- Multi-step Form Logic ---------- */
function initDietForm(){
  const form = document.getElementById('dietForm');
  if(!form) return;

  setupOptionCards(form);

  document.getElementById('dietNextBtn').addEventListener('click', () => dietChangeStep(1));
  document.getElementById('dietPrevBtn').addEventListener('click', () => dietChangeStep(-1));
  document.getElementById('dietGenerateBtn').addEventListener('click', onDietGenerate);
  document.getElementById('restartDietBtn')?.addEventListener('click', resetDietPlanner);
  document.getElementById('downloadDietBtn')?.addEventListener('click', downloadDietPDF);
  document.getElementById('emailDietBtn')?.addEventListener('click', () => sendPlanEmail('diet'));
}

/** Finds the error-msg element associated with an option-grid, whether it's
 *  wrapped in a .field-group or sits as a direct sibling inside the step. */
function getErrorElForGrid(grid){
  if(grid.nextElementSibling && grid.nextElementSibling.classList.contains('error-msg')){
    return grid.nextElementSibling;
  }
  const fieldGroup = grid.closest('.field-group');
  if(fieldGroup) return fieldGroup.querySelector('.error-msg');
  const stepEl = grid.closest('.form-step');
  return stepEl ? stepEl.querySelector('.error-msg') : null;
}

function setupOptionCards(scopeEl){
  scopeEl.querySelectorAll('.option-grid').forEach(grid => {
    grid.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', () => {
        grid.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        const errorEl = getErrorElForGrid(grid);
        if(errorEl) errorEl.style.display = 'none';
      });
    });
  });
}

function validateDietStep(step){
  const stepEl = document.querySelector(`#dietForm .form-step[data-step="${step}"]`);
  let valid = true;

  stepEl.querySelectorAll('.option-grid').forEach(grid => {
    const selected = grid.querySelector('.option-card.selected');
    const errorEl = getErrorElForGrid(grid);
    if(!selected){ valid = false; if(errorEl) errorEl.style.display = 'block'; }
  });

  stepEl.querySelectorAll('input[required]').forEach(input => {
    if(!input.value){ valid = false; input.style.borderColor = 'var(--c-danger)'; }
    else{ input.style.borderColor = ''; }
  });

  return valid;
}

function dietChangeStep(direction){
  if(direction === 1 && !validateDietStep(dietState.step)){
    showToast('Please complete this step before continuing.');
    return;
  }

  collectDietStepData(dietState.step);

  dietState.step += direction;
  dietState.step = Math.max(1, Math.min(dietState.totalSteps, dietState.step));

  document.querySelectorAll('#dietForm .form-step').forEach(s => s.classList.toggle('active', +s.dataset.step === dietState.step));
  document.querySelectorAll('#dietStepTracker .step-dot').forEach(dot => {
    const n = +dot.dataset.step;
    dot.classList.toggle('active', n === dietState.step);
    dot.classList.toggle('done', n < dietState.step);
  });

  document.getElementById('dietPrevBtn').style.visibility = dietState.step === 1 ? 'hidden' : 'visible';
  document.getElementById('dietNextBtn').style.display = dietState.step === dietState.totalSteps ? 'none' : 'inline-flex';
  document.getElementById('dietGenerateBtn').style.display = dietState.step === dietState.totalSteps ? 'inline-flex' : 'none';

  document.getElementById('dietForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function collectDietStepData(step){
  const d = dietState.data;
  if(step === 1){
    d.gender = document.querySelector('#dietForm .option-grid[data-name="gender"] .selected')?.dataset.value;
    d.age = +document.getElementById('dietAge').value;
    // Height entered as feet.inches (e.g. "5.8" = 5 ft 8 in). Parse and convert to cm.
    const heightRaw = document.getElementById('dietHeight').value.trim();
    const [ftPart, inPart] = heightRaw.split('.');
    const feet = parseInt(ftPart, 10) || 0;
    const inches = inPart ? parseInt(inPart, 10) : 0;
    const totalInches = (feet * 12) + inches;
    d.height = totalInches * 2.54; // stored internally in cm
    d.weight = +document.getElementById('dietWeight').value;
  }
  if(step === 2){
    d.goal = document.querySelector('#dietForm .option-grid[data-name="goal"] .selected')?.dataset.value;
  }
  if(step === 3){
    d.activity = document.querySelector('#dietForm .option-grid[data-name="activity"] .selected')?.dataset.value;
    d.gymDays = +document.getElementById('gymDays').value;
  }
  if(step === 4){
    d.budget = document.querySelector('#dietForm .option-grid[data-name="budget"] .selected')?.dataset.value;
    d.foodPref = document.querySelector('#dietForm .option-grid[data-name="foodPref"] .selected')?.dataset.value;
  }
  if(step === 5){
    d.allergies = document.getElementById('dietAllergies').value;
    d.email = document.getElementById('dietEmail').value;
  }
}

function onDietGenerate(){
  if(!validateDietStep(dietState.step)) { showToast('Please complete this step.'); return; }
  collectDietStepData(dietState.step);

  const plan = generateDietPlan(dietState.data);
  lastDietPlan = plan;

  document.getElementById('dietForm').style.display = 'none';
  document.getElementById('dietStepTracker').style.display = 'none';
  const output = document.getElementById('dietOutput');
  output.style.display = 'block';
  renderDietPlan(plan);
  output.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast('Your 7-day diet plan is ready!');

  if(dietState.data.email){
    sendPlanEmail('diet');
  }
}

function renderDietPlan(plan){
  document.getElementById('dietSummary').innerHTML = `
    <div class="summary-pill glass"><div class="sv">${plan.targetCalories}</div><div class="sl">Daily Calories</div></div>
    <div class="summary-pill glass"><div class="sv">${plan.targetProtein}g</div><div class="sl">Daily Protein</div></div>
    <div class="summary-pill glass"><div class="sv">${plan.waterLitres}L</div><div class="sl">Water Intake</div></div>
    <div class="summary-pill glass"><div class="sv">${plan.maintenance}</div><div class="sl">Maintenance Cals</div></div>
    ${(plan.notes && plan.notes.length) ? `<div class="plan-note" style="grid-column:1/-1;background:rgba(255,201,77,0.12);border:1px solid rgba(255,201,77,0.4);border-radius:10px;padding:12px 16px;margin-top:8px;font-size:0.9rem;">${plan.notes.map(n => `⚠ ${n}`).join('<br>')}</div>` : ''}
  `;

  const tabsEl = document.getElementById('dietDayTabs');
  const panelsEl = document.getElementById('dietDayPanels');
  tabsEl.innerHTML = plan.days.map((d,i) => `<button class="day-tab ${i===0?'active':''}" data-day="${i}">${d.day}</button>`).join('');

  panelsEl.innerHTML = plan.days.map((d,i) => `
    <div class="day-panel ${i===0?'active':''}" data-day="${i}">
      ${['breakfast','lunch','dinner','snacks'].map(mealKey => {
        const m = d.meals[mealKey];
        return `<div class="meal-card card">
          <div>
            <div class="meal-name">${mealKey}</div>
            <div class="meal-items">${m.name}</div>
          </div>
          <div class="meal-macro">
            <div class="mc-cal">${m.cal}</div>
            <div class="mc-p">kcal · ${m.protein}g protein</div>
          </div>
        </div>`;
      }).join('')}
      <div class="day-totals">
        <div class="dt-chip">Total: <b>${d.totalCal} kcal</b></div>
        <div class="dt-chip">Protein: <b>${d.totalProtein}g</b></div>
        <div class="dt-chip">Water: <b>${plan.waterLitres}L</b></div>
      </div>
    </div>
  `).join('');

  tabsEl.querySelectorAll('.day-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      tabsEl.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      panelsEl.querySelectorAll('.day-panel').forEach(p => p.classList.toggle('active', p.dataset.day === tab.dataset.day));
    });
  });
}

function resetDietPlanner(){
  dietState.step = 1;
  dietState.data = { gender:null, age:null, height:null, weight:null, goal:null, activity:null, gymDays:3, budget:null, foodPref:null, allergies:'', email:'' };
  document.getElementById('dietForm').reset();
  document.getElementById('dietForm').style.display = 'block';
  document.getElementById('dietStepTracker').style.display = 'flex';
  document.getElementById('dietOutput').style.display = 'none';
  document.querySelectorAll('#dietForm .option-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('#dietForm .form-step').forEach(s => s.classList.toggle('active', +s.dataset.step === 1));
  document.querySelectorAll('#dietStepTracker .step-dot').forEach(dot => {
    dot.classList.toggle('active', +dot.dataset.step === 1);
    dot.classList.remove('done');
  });
  document.getElementById('dietPrevBtn').style.visibility = 'hidden';
  document.getElementById('dietNextBtn').style.display = 'inline-flex';
  document.getElementById('dietGenerateBtn').style.display = 'none';
  document.getElementById('diet-planner').scrollIntoView({ behavior: 'smooth' });
}

function downloadDietPDF(){
  if(!lastDietPlan){ showToast('Please generate a plan first.'); return; }
  if(!window.jspdf){ showToast('PDF library failed to load — check your internet connection.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 18;

  doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
  doc.text('FitWithAbdullah — 7-Day Diet Plan', 14, y); y += 10;

  doc.setFontSize(11); doc.setFont('helvetica', 'normal');
  doc.text(`Daily Target: ${lastDietPlan.targetCalories} kcal | Protein: ${lastDietPlan.targetProtein}g | Water: ${lastDietPlan.waterLitres}L`, 14, y);
  y += 10;

  lastDietPlan.days.forEach(d => {
    if(y > 260){ doc.addPage(); y = 18; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
    doc.text(d.day, 14, y); y += 7;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    ['breakfast','lunch','dinner','snacks'].forEach(k => {
      const m = d.meals[k];
      const label = k.charAt(0).toUpperCase()+k.slice(1);
      doc.text(`${label}: ${m.name} (${m.cal} kcal, ${m.protein}g protein)`, 16, y);
      y += 6;
    });
    doc.setFont('helvetica', 'italic');
    doc.text(`Day Total: ${d.totalCal} kcal | ${d.totalProtein}g protein`, 16, y);
    y += 10;
    doc.setFont('helvetica', 'normal');
  });

  doc.save('FitWithAbdullah-Diet-Plan.pdf');
}
