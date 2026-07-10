/* ============================================================
   workout.js — Workout Planner: multi-step form, plan generation, PDF
   ============================================================ */

const workoutState = {
  step: 1,
  totalSteps: 4,
  data: { goal:null, experience:null, gymAccess:null, days:4 }
};
let lastWorkoutPlan = null;

/* ---------- Exercise Database ---------- */
const EXERCISE_DB = {
  chest: [
    { name:'Bench Press', target:'Chest, Triceps, Shoulders', equip:['full_gym'], difficulty:'Intermediate', tip:'Keep shoulder blades pulled back and feet flat on the floor.' },
    { name:'Push-ups', target:'Chest, Triceps, Core', equip:['full_gym','home_basic','bodyweight'], difficulty:'Beginner', tip:'Keep your body in a straight line from head to heels.' },
    { name:'Chest Press Machine', target:'Chest, Triceps', equip:['full_gym'], difficulty:'Beginner', tip:'Adjust seat so handles align with mid-chest.' },
    { name:'Cable Fly', target:'Chest', equip:['full_gym'], difficulty:'Intermediate', tip:'Control the stretch, don\'t let the cables snap back.' },
  ],
  back: [
    { name:'Lat Pulldown', target:'Back, Biceps', equip:['full_gym'], difficulty:'Beginner', tip:'Pull to upper chest, avoid leaning back excessively.' },
    { name:'Pull-ups', target:'Back, Biceps', equip:['full_gym','home_basic'], difficulty:'Advanced', tip:'Use assisted machine or bands if you can\'t do a full rep yet.' },
    { name:'Cable Row', target:'Back, Rear Delts', equip:['full_gym'], difficulty:'Beginner', tip:'Squeeze shoulder blades together at the end of each rep.' },
    { name:'Deadlift', target:'Back, Glutes, Hamstrings', equip:['full_gym'], difficulty:'Advanced', tip:'Keep the bar close to your shins and back flat throughout.' },
  ],
  legs: [
    { name:'Squat', target:'Quads, Glutes, Hamstrings', equip:['full_gym','home_basic','bodyweight'], difficulty:'Intermediate', tip:'Keep knees tracking over toes, chest up.' },
    { name:'Leg Press', target:'Quads, Glutes', equip:['full_gym'], difficulty:'Beginner', tip:'Don\'t lock your knees out fully at the top.' },
    { name:'Leg Extension', target:'Quads', equip:['full_gym'], difficulty:'Beginner', tip:'Control the negative, avoid swinging the weight.' },
    { name:'Leg Curl', target:'Hamstrings', equip:['full_gym'], difficulty:'Beginner', tip:'Squeeze at the top for a full contraction.' },
  ],
  shoulders: [
    { name:'Shoulder Press', target:'Shoulders, Triceps', equip:['full_gym','home_basic'], difficulty:'Intermediate', tip:'Avoid arching your lower back excessively.' },
    { name:'Lateral Raise', target:'Side Delts', equip:['full_gym','home_basic'], difficulty:'Beginner', tip:'Lead with your elbows, not your hands.' },
    { name:'Face Pull', target:'Rear Delts, Upper Back', equip:['full_gym'], difficulty:'Beginner', tip:'Pull towards your face, elbows high.' },
  ],
  arms: [
    { name:'Bicep Curl', target:'Biceps', equip:['full_gym','home_basic'], difficulty:'Beginner', tip:'Avoid swinging your body to lift the weight.' },
    { name:'Tricep Pushdown', target:'Triceps', equip:['full_gym'], difficulty:'Beginner', tip:'Keep elbows pinned to your sides.' },
    { name:'Hammer Curl', target:'Biceps, Forearms', equip:['full_gym','home_basic'], difficulty:'Beginner', tip:'Keep wrists neutral throughout the movement.' },
  ],
  core: [
    { name:'Plank', target:'Core', equip:['full_gym','home_basic','bodyweight'], difficulty:'Beginner', tip:'Keep hips level, don\'t let them sag.' },
    { name:'Crunches', target:'Abs', equip:['full_gym','home_basic','bodyweight'], difficulty:'Beginner', tip:'Focus on curling the spine, not pulling your neck.' },
  ],
  cardio: [
    { name:'Incline Treadmill Walk', target:'Cardiovascular, Legs', equip:['full_gym'], difficulty:'Beginner', tip:'Aim for a pace where conversation feels slightly challenging.' },
    { name:'Jump Rope', target:'Cardiovascular, Calves', equip:['full_gym','home_basic','bodyweight'], difficulty:'Beginner', tip:'Land softly on the balls of your feet.' },
  ]
};

/* ---------- Split Templates by Days Per Week ---------- */
const SPLIT_TEMPLATES = {
  3: [ ['chest','shoulders'], ['back','arms'], ['legs','core'], [], [], [], [] ],
  4: [ ['chest','arms'], ['back','shoulders'], ['legs'], ['core','cardio'], [], [], [] ],
  5: [ ['chest'], ['back'], ['legs'], ['shoulders','arms'], ['core','cardio'], [], [] ],
  6: [ ['chest','arms'], ['back','arms'], ['legs'], ['shoulders','core'], ['chest','back'], ['legs','cardio'], [] ],
};

const SETS_REPS = {
  beginner:      { sets: 3, reps: '10-12', rest: '60-90s' },
  intermediate:  { sets: 4, reps: '8-12',  rest: '60-75s' },
  advanced:      { sets: 4, reps: '6-10',  rest: '45-75s' },
};

function pickExercisesForGroup(group, equip, count){
  const pool = EXERCISE_DB[group]?.filter(ex => ex.equip.includes(equip)) || [];
  const fallbackPool = pool.length ? pool : (EXERCISE_DB[group] || []);
  return fallbackPool.slice(0, count);
}

function generateWorkoutPlan(data){
  const template = SPLIT_TEMPLATES[data.days] || SPLIT_TEMPLATES[4];
  const setsReps = SETS_REPS[data.experience] || SETS_REPS.beginner;

  const days = DAYS_WORKOUT_NAMES.map((dayName, i) => {
    const groups = template[i] || [];
    if(groups.length === 0){
      return { day: dayName, isRest: true, exercises: [], groupLabel: 'Rest Day' };
    }
    let exercises = [];
    groups.forEach(g => {
      const perGroupCount = groups.length > 1 ? 2 : 4;
      exercises = exercises.concat(pickExercisesForGroup(g, data.gymAccess, perGroupCount).map(ex => ({ ...ex, ...setsReps })));
    });
    return {
      day: dayName,
      isRest: false,
      groupLabel: groups.map(g => g.charAt(0).toUpperCase()+g.slice(1)).join(' + '),
      exercises
    };
  });

  return { data, days };
}

const DAYS_WORKOUT_NAMES = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

/* ---------- Multi-step Form Logic ---------- */
function initWorkoutForm(){
  const form = document.getElementById('workoutForm');
  if(!form) return;

  setupOptionCards(form);

  document.getElementById('workoutNextBtn').addEventListener('click', () => workoutChangeStep(1));
  document.getElementById('workoutPrevBtn').addEventListener('click', () => workoutChangeStep(-1));
  document.getElementById('workoutGenerateBtn').addEventListener('click', onWorkoutGenerate);
  document.getElementById('restartWorkoutBtn')?.addEventListener('click', resetWorkoutPlanner);
  document.getElementById('downloadWorkoutBtn')?.addEventListener('click', downloadWorkoutPDF);
}

function validateWorkoutStep(step){
  const stepEl = document.querySelector(`#workoutForm .form-step[data-step="${step}"]`);
  let valid = true;
  stepEl.querySelectorAll('.option-grid').forEach(grid => {
    const selected = grid.querySelector('.option-card.selected');
    const errorEl = getErrorElForGrid(grid);
    if(!selected){ valid = false; if(errorEl) errorEl.style.display = 'block'; }
  });
  return valid;
}

function workoutChangeStep(direction){
  if(direction === 1 && !validateWorkoutStep(workoutState.step)){
    showToast('Please complete this step before continuing.');
    return;
  }
  collectWorkoutStepData(workoutState.step);

  workoutState.step += direction;
  workoutState.step = Math.max(1, Math.min(workoutState.totalSteps, workoutState.step));

  document.querySelectorAll('#workoutForm .form-step').forEach(s => s.classList.toggle('active', +s.dataset.step === workoutState.step));
  document.querySelectorAll('#workout-planner .step-dot').forEach(dot => {
    const n = +dot.dataset.step;
    dot.classList.toggle('active', n === workoutState.step);
    dot.classList.toggle('done', n < workoutState.step);
  });

  document.getElementById('workoutPrevBtn').style.visibility = workoutState.step === 1 ? 'hidden' : 'visible';
  document.getElementById('workoutNextBtn').style.display = workoutState.step === workoutState.totalSteps ? 'none' : 'inline-flex';
  document.getElementById('workoutGenerateBtn').style.display = workoutState.step === workoutState.totalSteps ? 'inline-flex' : 'none';

  document.getElementById('workoutForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function collectWorkoutStepData(step){
  const d = workoutState.data;
  if(step === 1) d.goal = document.querySelector('#workoutForm .option-grid[data-name="wGoal"] .selected')?.dataset.value;
  if(step === 2) d.experience = document.querySelector('#workoutForm .option-grid[data-name="wExperience"] .selected')?.dataset.value;
  if(step === 3) d.gymAccess = document.querySelector('#workoutForm .option-grid[data-name="gymAccess"] .selected')?.dataset.value;
  if(step === 4) d.days = +document.querySelector('#workoutForm .option-grid[data-name="wDays"] .selected')?.dataset.value;
}

function onWorkoutGenerate(){
  if(!validateWorkoutStep(workoutState.step)) { showToast('Please complete this step.'); return; }
  collectWorkoutStepData(workoutState.step);

  const plan = generateWorkoutPlan(workoutState.data);
  lastWorkoutPlan = plan;

  document.getElementById('workoutForm').style.display = 'none';
  document.querySelector('#workout-planner .step-tracker').style.display = 'none';
  const output = document.getElementById('workoutOutput');
  output.style.display = 'block';
  renderWorkoutPlan(plan);
  output.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast('Your weekly workout plan is ready!');
}

function renderWorkoutPlan(plan){
  const trainingDays = plan.days.filter(d => !d.isRest).length;
  const totalExercises = plan.days.reduce((sum,d) => sum + d.exercises.length, 0);

  document.getElementById('workoutSummary').innerHTML = `
    <div class="summary-pill glass"><div class="sv">${trainingDays}</div><div class="sl">Training Days</div></div>
    <div class="summary-pill glass"><div class="sv">${7-trainingDays}</div><div class="sl">Rest Days</div></div>
    <div class="summary-pill glass"><div class="sv">${totalExercises}</div><div class="sl">Total Exercises</div></div>
    <div class="summary-pill glass"><div class="sv">${plan.data.experience.charAt(0).toUpperCase()+plan.data.experience.slice(1)}</div><div class="sl">Level</div></div>
  `;

  const tabsEl = document.getElementById('workoutDayTabs');
  const panelsEl = document.getElementById('workoutDayPanels');
  tabsEl.innerHTML = plan.days.map((d,i) => `<button class="day-tab ${i===0?'active':''}" data-day="${i}">${d.day}</button>`).join('');

  panelsEl.innerHTML = plan.days.map((d,i) => {
    if(d.isRest){
      return `<div class="day-panel ${i===0?'active':''}" data-day="${i}">
        <div class="day-rest card"><div class="rest-icon">😴</div><h4>Rest Day</h4><p>Recovery is when your muscles actually grow. Prioritize sleep, hydration and light stretching.</p></div>
      </div>`;
    }
    return `<div class="day-panel ${i===0?'active':''}" data-day="${i}">
      <div style="margin-bottom:18px; font-family:var(--font-mono); font-size:0.8rem; color:var(--c-primary); letter-spacing:1px; text-transform:uppercase;">${d.groupLabel}</div>
      ${d.exercises.map(ex => `
        <div class="exercise-row card">
          <div class="ex-icon">${exerciseIconSVG(ex.name)}</div>
          <div class="ex-info">
            <div class="ex-name">${ex.name}</div>
            <div class="ex-target">${ex.target} · ${ex.difficulty}</div>
          </div>
          <div class="ex-meta">
            <div><div>${ex.sets}</div><div class="em-lbl">Sets</div></div>
            <div><div>${ex.reps}</div><div class="em-lbl">Reps</div></div>
            <div><div>${ex.rest}</div><div class="em-lbl">Rest</div></div>
          </div>
        </div>
      `).join('')}
    </div>`;
  }).join('');

  tabsEl.querySelectorAll('.day-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      tabsEl.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      panelsEl.querySelectorAll('.day-panel').forEach(p => p.classList.toggle('active', p.dataset.day === tab.dataset.day));
    });
  });
}

function exerciseIconSVG(){
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="9" y1="9" x2="9" y2="15"/><line x1="15" y1="9" x2="15" y2="15"/></svg>`;
}

function resetWorkoutPlanner(){
  workoutState.step = 1;
  workoutState.data = { goal:null, experience:null, gymAccess:null, days:4 };
  document.getElementById('workoutForm').reset();
  document.getElementById('workoutForm').style.display = 'block';
  document.querySelector('#workout-planner .step-tracker').style.display = 'flex';
  document.getElementById('workoutOutput').style.display = 'none';
  document.querySelectorAll('#workoutForm .option-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('#workoutForm .form-step').forEach(s => s.classList.toggle('active', +s.dataset.step === 1));
  document.querySelectorAll('#workout-planner .step-dot').forEach(dot => {
    dot.classList.toggle('active', +dot.dataset.step === 1);
    dot.classList.remove('done');
  });
  document.getElementById('workoutPrevBtn').style.visibility = 'hidden';
  document.getElementById('workoutNextBtn').style.display = 'inline-flex';
  document.getElementById('workoutGenerateBtn').style.display = 'none';
  document.getElementById('workout-planner').scrollIntoView({ behavior: 'smooth' });
}

function downloadWorkoutPDF(){
  if(!lastWorkoutPlan){ showToast('Please generate a plan first.'); return; }
  if(!window.jspdf){ showToast('PDF library failed to load — check your internet connection.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 18;

  doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
  doc.text('FitWithAbdullah — Weekly Workout Plan', 14, y); y += 10;

  doc.setFontSize(11); doc.setFont('helvetica', 'normal');
  doc.text(`Level: ${lastWorkoutPlan.data.experience} | Goal: ${lastWorkoutPlan.data.goal.replace('_',' ')} | Days/Week: ${lastWorkoutPlan.data.days}`, 14, y);
  y += 10;

  lastWorkoutPlan.days.forEach(d => {
    if(y > 255){ doc.addPage(); y = 18; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
    doc.text(`${d.day} — ${d.isRest ? 'Rest Day' : d.groupLabel}`, 14, y); y += 7;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    if(d.isRest){
      doc.text('Recovery day — prioritize sleep, hydration and light stretching.', 16, y);
      y += 8;
    }else{
      d.exercises.forEach(ex => {
        doc.text(`${ex.name} — ${ex.sets} sets x ${ex.reps} reps, rest ${ex.rest}`, 16, y);
        y += 6;
        if(y > 270){ doc.addPage(); y = 18; }
      });
      y += 4;
    }
  });

  doc.save('FitWithAbdullah-Workout-Plan.pdf');
}
