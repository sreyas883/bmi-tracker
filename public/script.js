// Screen handling
const screenWelcome = document.getElementById("screen-welcome");
const screenBmi = document.getElementById("screen-bmi");

const welcomeForm = document.getElementById("welcome-form");
const displayNameInput = document.getElementById("display-name");
const userNameDisplay = document.getElementById("user-name-display");

const bmiForm = document.getElementById("bmi-form");
const heightInput = document.getElementById("height");
const weightInput = document.getElementById("weight");
const ageInput = document.getElementById("age");
const resetBtn = document.getElementById("reset-btn");
const backBtn = document.getElementById("back-btn");

// Result elements
const resultCard = document.getElementById("result-card");
const bmiNumberEl = document.getElementById("bmi-number");
const bmiCategoryEl = document.getElementById("bmi-category");
const bmiRangeEl = document.getElementById("bmi-range");
const bmiMessageEl = document.getElementById("bmi-message");
const bmiPillEl = document.getElementById("bmi-pill");

// Range highlight
const rangeUnder = document.getElementById("range-under");
const rangeNormal = document.getElementById("range-normal");
const rangeOver = document.getElementById("range-over");
const rangeObese = document.getElementById("range-obese");
const allRanges = [rangeUnder, rangeNormal, rangeOver, rangeObese];

// Helpers
function showScreen(which) {
  if (which === "welcome") {
    screenWelcome.classList.remove("hidden");
    screenBmi.classList.add("hidden");
  } else {
    screenWelcome.classList.add("hidden");
    screenBmi.classList.remove("hidden");
  }
}

function clearRangeHighlight() {
  allRanges.forEach((item) => item.classList.remove("active"));
}

function setResult(bmi) {
  let category = "";
  let rangeText = "";
  let pillClass = "pill-normal";
  let msg = "";
  let activeRangeElement = rangeNormal;

  if (bmi < 18.5) {
    category = "Underweight";
    rangeText = "< 18.5";
    pillClass = "pill-under";
    msg =
      "Your BMI is in the underweight range. It may help to talk with a healthcare professional about nutrition and overall health.";
    activeRangeElement = rangeUnder;
  } else if (bmi < 25) {
    category = "Normal";
    rangeText = "18.5 – 24.9";
    pillClass = "pill-normal";
    msg =
      "You’re currently in the normal BMI range. Keeping a steady routine with movement, balanced food, and good sleep supports this.";
    activeRangeElement = rangeNormal;
  } else if (bmi < 30) {
    category = "Overweight";
    rangeText = "25 – 29.9";
    pillClass = "pill-over";
    msg =
      "Your BMI is in the overweight range. Small, consistent changes in activity and meals can gently move you toward a healthier range.";
    activeRangeElement = rangeOver;
  } else {
    category = "Obese";
    rangeText = "≥ 30";
    pillClass = "pill-obese";
    msg =
      "Your BMI is in the obese range. A healthcare professional can help you build a safe, realistic plan tailored to you.";
    activeRangeElement = rangeObese;
  }

  bmiNumberEl.textContent = bmi.toFixed(1);
  bmiCategoryEl.textContent = category;
  bmiRangeEl.textContent = rangeText;
  bmiMessageEl.textContent = msg;

  // update pill classes
  bmiPillEl.className = "pill " + pillClass;
  bmiPillEl.textContent = category;

  // Highlight active range
  clearRangeHighlight();
  activeRangeElement.classList.add("active");

  // show + animate card
  resultCard.classList.remove("hidden");
  resultCard.classList.remove("pop");
  void resultCard.offsetWidth; // reflow to restart animation
  resultCard.classList.add("pop");
}

// Welcome form submit
const nameError = document.getElementById("name-error");

welcomeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = displayNameInput.value.trim();

  if (!name) {
    nameError.classList.remove("hidden");
    displayNameInput.classList.add("error");
    displayNameInput.focus();
    return;
  }

  nameError.classList.add("hidden");
  displayNameInput.classList.remove("error");

  userNameDisplay.textContent =
    name.toLowerCase() === "sreyas" ? "sreyas" : name;

  showScreen("bmi");
  heightInput.focus();
});

// BMI form submit  + send data to server
// BMI form submit
bmiForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const height = parseFloat(heightInput.value);
  const weight = parseFloat(weightInput.value);
  const age = ageInput.value ? parseInt(ageInput.value, 10) : null;

  if (!height || !weight || height <= 0 || weight <= 0) {
    alert("Please enter valid height and weight.");
    return;
  }

  const heightMeters = height / 100;
  const bmi = weight / (heightMeters * heightMeters);

  // update UI
  setResult(bmi);

  // 🔴 PUT THE PAYLOAD HERE (now it's valid JS, no red underline)
  const payload = {
    name: displayNameInput.value || null,
    heightCm: height,
    weightKg: weight,
    age: age,
    bmi: bmi,
    // we can also send category from the text on the page
    category: bmiCategoryEl.textContent || null,
    timestamp: new Date().toISOString(),
  };

  fetch("/api/bmi", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // optional: "X-From-App": "bmi-tracker",
    },
    body: JSON.stringify(payload),
  })
    .then((res) => {
      if (!res.ok) {
        console.error("Failed to save BMI entry");
      }
      return res.json().catch(() => null);
    })
    .then((data) => {
      console.log("Saved BMI entry:", data);
    })
    .catch((err) => {
      console.error("Error sending BMI entry", err);
    });
});


// Reset button
resetBtn.addEventListener("click", () => {
  heightInput.value = "";
  weightInput.value = "";
  ageInput.value = "";

  resultCard.classList.add("hidden");
  clearRangeHighlight();
});

// Back to intro
backBtn.addEventListener("click", () => {
  showScreen("welcome");
});

// Start on welcome
showScreen("welcome");
