/* ============================================================
   calculator.js — BMI / Water / Protein / Calorie Calculators
   ============================================================ */

function calcBMI(heightCm, weightKg){
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

/** Converts a "feet.inches" string (e.g. "5.8" = 5 ft 8 in) to centimeters */
function feetInchesToCm(raw){
  const [ftPart, inPart] = String(raw).trim().split('.');
  const feet = parseInt(ftPart, 10) || 0;
  const inches = inPart ? parseInt(inPart, 10) : 0;
  return ((feet * 12) + inches) * 2.54;
}

function bmiCategory(bmi){
  if(bmi < 18.5) return { label: 'Underweight', className: 'under', color: '#5AC8FA' };
  if(bmi < 25)   return { label: 'Normal', className: 'normal', color: '#4ADE80' };
  if(bmi < 30)   return { label: 'Overweight', className: 'over', color: '#FFC94D' };
  return { label: 'Obese', className: 'obese', color: '#FF5470' };
}

/** Mifflin-St Jeor BMR formula, then scaled by activity factor for TDEE */
function calcMaintenanceCalories(gender, age, heightCm, weightKg, activityFactor){
  let bmr;
  if(gender === 'male'){
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }else{
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  }
  return Math.round(bmr * activityFactor);
}

function calcWaterIntake(weightKg, factor){
  return (weightKg * factor).toFixed(1);
}

function calcProteinNeeds(weightKg, gPerKg){
  return Math.round(weightKg * gPerKg);
}

function initCalculators(){
  // Tab switching
  document.querySelectorAll('.calc-tab').forEach(tab => {
    tab.addEventListener('click', function(){
      document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.calc-panel').forEach(p => p.classList.remove('active'));
      this.classList.add('active');
      document.getElementById('calc-' + this.dataset.calc).classList.add('active');
    });
  });

  // BMI
  const bmiBtn = document.getElementById('bmiCalcBtn');
  if(bmiBtn){
    bmiBtn.addEventListener('click', function(){
      const h = feetInchesToCm(document.getElementById('bmiHeight').value);
      const w = parseFloat(document.getElementById('bmiWeight').value);
      if(!h || !w){ showToast('Please enter both height and weight.'); return; }
      const bmi = calcBMI(h, w);
      const cat = bmiCategory(bmi);
      document.getElementById('bmiValue').textContent = bmi.toFixed(1);
      const catEl = document.getElementById('bmiCategory');
      catEl.textContent = cat.label;
      catEl.style.background = cat.color + '22';
      catEl.style.color = cat.color;
      document.getElementById('bmiResult').classList.add('show');
    });
  }

  // Water
  const waterBtn = document.getElementById('waterCalcBtn');
  if(waterBtn){
    waterBtn.addEventListener('click', function(){
      const w = parseFloat(document.getElementById('waterWeight').value);
      const factor = parseFloat(document.getElementById('waterActivity').value);
      if(!w){ showToast('Please enter your weight.'); return; }
      const litres = calcWaterIntake(w, factor);
      document.getElementById('waterValue').textContent = litres + 'L';
      document.getElementById('waterResult').classList.add('show');
    });
  }

  // Protein
  const proteinBtn = document.getElementById('proteinCalcBtn');
  if(proteinBtn){
    proteinBtn.addEventListener('click', function(){
      const w = parseFloat(document.getElementById('proteinWeight').value);
      const gPerKg = parseFloat(document.getElementById('proteinGoal').value);
      if(!w){ showToast('Please enter your weight.'); return; }
      const grams = calcProteinNeeds(w, gPerKg);
      document.getElementById('proteinValue').textContent = grams + 'g';
      document.getElementById('proteinResult').classList.add('show');
    });
  }

  // Calories
  const calBtn = document.getElementById('calCalcBtn');
  if(calBtn){
    calBtn.addEventListener('click', function(){
      const gender = document.getElementById('calGender').value;
      const age = parseFloat(document.getElementById('calAge').value);
      const h = feetInchesToCm(document.getElementById('calHeight').value);
      const w = parseFloat(document.getElementById('calWeight').value);
      const activity = parseFloat(document.getElementById('calActivity').value);
      if(!age || !h || !w){ showToast('Please fill in all fields.'); return; }
      const cals = calcMaintenanceCalories(gender, age, h, w, activity);
      document.getElementById('calValue').textContent = cals.toLocaleString();
      document.getElementById('calResult').classList.add('show');
    });
  }
}
