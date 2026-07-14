/* ================================
   EmailJS Configuration
================================ */

const EMAILJS_PUBLIC_KEY  = "IVPyXr8tJSz8Ff3qQ";
const EMAILJS_SERVICE_ID  = "abdullah";
const EMAILJS_TEMPLATE_ID = "template_yc77bef";

const WHATSAPP_NUMBER = "923330480775";

/* ================================
   Initialize EmailJS
================================ */

function initEmailJS() {
    if (!window.emailjs) {
        console.error("EmailJS library not loaded!");
        return;
    }

    try {
        emailjs.init(EMAILJS_PUBLIC_KEY);
        console.log("✅ EmailJS Initialized");
    } catch (error) {
        console.error("EmailJS Init Error:", error);
    }
}

/* ================================
   Check Configuration
================================ */

function isEmailJSConfigured() {
    return (
        EMAILJS_PUBLIC_KEY &&
        EMAILJS_SERVICE_ID &&
        EMAILJS_TEMPLATE_ID
    );
}

/* ================================
   Send Diet / Workout Plan
================================ */

function sendPlanEmail(type) {

    const email = dietState.data.email;

    if (!email) {
        showToast("Please enter your email.");
        return;
    }

    if (!isEmailJSConfigured()) {
        showToast("EmailJS is not configured.");
        return;
    }

    const plan = type === "diet"
        ? lastDietPlan
        : lastWorkoutPlan;

    // A short, generic message with no real content is what usually gets an
    // automated sender flagged as spam. Send the full plan instead.
    const planSummary = type === "diet"
        ? `Daily Target — Calories: ${plan.targetCalories} kcal | Protein: ${plan.targetProtein}g | Water: ${plan.waterLitres}L\n\n` +
          plan.days.map(d =>
            `${d.day}\n` +
            `Breakfast: ${d.meals.breakfast.name} (${d.meals.breakfast.cal} kcal)\n` +
            `Lunch: ${d.meals.lunch.name} (${d.meals.lunch.cal} kcal)\n` +
            `Dinner: ${d.meals.dinner.name} (${d.meals.dinner.cal} kcal)\n` +
            `Snacks: ${d.meals.snacks.name} (${d.meals.snacks.cal} kcal)\n` +
            `Day Total: ${d.totalCal} kcal, ${d.totalProtein}g protein`
          ).join('\n\n')
        : `Workout Days: ${plan.days.filter(d => !d.isRest).length}`;

    const templateParams = {

        to_email: email,

        plan_type:
            type === "diet"
                ? "Diet Plan"
                : "Workout Plan",

        plan_summary: planSummary,

        from_name: "FitWithAbdullah",

        reply_to: "abdullah.sheikh6471468@gmail.com"

    };

    emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams
    )

    .then(function () {

        showToast("✅ Email Sent Successfully");

    })

    .catch(function (error) {

        console.error("EmailJS Error:", error);

        alert(
            "Status : " + error.status +
            "\nText : " + error.text
        );

    });

}

/* ================================
   Initialize Everything
================================ */

document.addEventListener("DOMContentLoaded", function () {

    initEmailJS();

});