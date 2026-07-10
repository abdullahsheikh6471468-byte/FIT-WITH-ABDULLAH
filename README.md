# FitWithAbdullah — Gym Fitness Website

A fully responsive, dark-themed fitness website built with **HTML5, CSS3 and Vanilla JavaScript only** — no frameworks, no backend.

## 📁 Project Structure
```
index.html
css/
  style.css        → design system, base styles, all sections
  responsive.css    → mobile/tablet/desktop breakpoints
js/
  main.js           → nav, animations, sliders, accordions, content injection
  diet.js           → diet planner form + Pakistani meal plan generator + PDF
  workout.js        → workout planner form + weekly split generator + PDF
  calculator.js     → BMI / water / protein / maintenance-calorie calculators
  email.js          → EmailJS integration + WhatsApp contact form
  storage.js        → progress tracker (LocalStorage) + SVG chart
images/            → your transformation photos (already included)
```

## ✅ What Already Works Out Of The Box
- Fully responsive layout (mobile → tablet → laptop → desktop), tested at 390px, 820px, 1440px with zero horizontal overflow.
- Diet Planner: 5-step form → generates a real 7-day Pakistani meal plan based on your calorie/protein targets (Mifflin-St Jeor formula), goal, budget, food preference and allergies. Downloadable as PDF.
- Workout Planner: 4-step form → generates a weekly training split with sets/reps/rest per exercise based on your goal, experience and equipment access. Downloadable as PDF.
- BMI / Water / Protein / Maintenance Calorie calculators.
- Progress Tracker with LocalStorage persistence and a live SVG trend chart.
- Before/After transformation slider (drag to compare), timeline, and photo gallery using your uploaded photos.
- Testimonials slider, FAQ accordion, exercise library, fitness guide accordion.
- Contact form → opens WhatsApp with a prefilled message to **0333-0480775**.

## ⚙️ Setup Required Before Going Live

### 1. Email Sending (EmailJS)
The site is wired for EmailJS but needs your own free account:
1. Sign up at [emailjs.com](https://www.emailjs.com)
2. Create an Email Service + Email Template
3. Open `js/email.js` and replace:
   ```js
   const EMAILJS_PUBLIC_KEY  = 'YOUR_EMAILJS_PUBLIC_KEY';
   const EMAILJS_SERVICE_ID  = 'YOUR_EMAILJS_SERVICE_ID';
   const EMAILJS_TEMPLATE_ID = 'YOUR_EMAILJS_TEMPLATE_ID';
   ```
   Until you do this, the site works perfectly fine — it just skips emailing and shows the plan on-screen only.

### 2. Replace Demo Content
- **Transformation photos**: swap the files in `images/` (keep the same filenames, or update the `src` attributes in `index.html`'s Transformation section).
- **Transformation stats** (weight before/after, body fat %, etc.) in the Transformation section are placeholder — update with your real numbers.
- **Social links** (GitHub, Instagram) in the header, About, and Footer are placeholder `#`/generic URLs — replace with your real profile URLs.
- **Testimonials** are example content — replace with real client feedback once available.

### 3. WhatsApp Number
Already set to `923330480775` (Abdullah's number) in `js/email.js` (`WHATSAPP_NUMBER`) and in the footer/floating button `href` links in `index.html`.

## 🚀 Deploying to GitHub Pages
1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**, set source to your main branch (root).
3. Your site will be live at `https://yourusername.github.io/repo-name/`.

No build step is required — it's plain HTML/CSS/JS.

## 🧪 Notes
- Google Fonts, jsPDF and EmailJS are loaded from public CDNs — an internet connection is required for full styling and PDF/email features.
- Progress Tracker data is stored per-browser via LocalStorage (not shared across devices).
