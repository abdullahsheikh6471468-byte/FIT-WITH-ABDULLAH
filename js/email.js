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

    const planSummary = type === "diet"
        ? `Calories: ${plan.targetCalories}
Protein: ${plan.targetProtein}
Water: ${plan.waterLitres}L`
        : `Workout Days: ${plan.days.filter(d => !d.isRest).length}`;

    const templateParams = {

        to_email: email,

        plan_type:
            type === "diet"
                ? "Diet Plan"
                : "Workout Plan",

        plan_summary: planSummary,

        from_name: "FitWithAbdullah"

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