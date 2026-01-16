// --- ADMIN LOGIN ---
const ADMIN_CODE = "fightmaster123"; // change this to your secret admin code
const adminPanel = document.getElementById("adminPanel");

const userCode = prompt(
  "Enter admin code to access admin panel (leave blank to join as normal user):"
);

if (userCode === ADMIN_CODE) {
  adminPanel.style.display = "block";
} else {
  adminPanel.style.display = "none";
}

// --- DYNAMIC FIGHTS DATA ---
let fights = [
  {
    name: "Patton vs Baylor",
    odds: {
      pattonML: -210,
      baylorML: 150,
      koAnytime: 195,
      pattonKO: 135,
      baylorKO: 360,
      distance: 150
    }
  },
  {
    name: "Brice vs Gaines",
    odds: {
      briceML: -225,
      gainesML: 150,
      koAnytime: 150,
      briceKO: 185,
      gainesKO: 400,
      distance2: 125
    }
  }
];

const fightsContainer = document.getElementById("fightsContainer");
const betList = document.getElementById("bets");
const totalOddsEl = document.getElementById("totalOdds");
const payoutEl = document.getElementById("payout");
const stakeInput = document.getElementById("stake");
const clearBtn = document.getElementById("clear");
const updateBtn = document.getElementById("updateOdds");
const adminInputsContainer = document.getElementById("adminInputs");

let selectedBets = [];

// --- HELPER FUNCTION ---
function americanToDecimal(odds) {
  return odds > 0 ? odds / 100 + 1 : 100 / Math.abs(odds) + 1;
}

// --- RENDER FIGHTS ---
function renderFights() {
  fightsContainer.innerHTML = "";
  fights.forEach((fight, fightIndex) => {
    const card = document.createElement("div");
    card.className = "fight-card";
    card.innerHTML = `<h2>${fight.name}</h2>`;

    const grid = document.createElement("div");
    grid.className = "odds-grid";

    for (let key in fight.odds) {
      const btn = document.createElement("button");
      btn.className = "odd";
      btn.dataset.key = key;
      btn.dataset.fightIndex = fightIndex;
      const value = fight.odds[key];
      btn.innerHTML = `${key.replace(/([A-Z])/g, " $1")} <span>${
        value > 0 ? "+" + value : value
      }</span>`;
      btn.addEventListener("click", () => toggleBet(btn, fightIndex, key));
      grid.appendChild(btn);
    }

    card.appendChild(grid);
    fightsContainer.appendChild(card);
  });
}

// --- ADMIN PANEL ---
function renderAdmin() {
  adminInputsContainer.innerHTML = "";
  fights.forEach((fight, fightIndex) => {
    const section = document.createElement("div");
    section.className = "admin-grid";
    for (let key in fight.odds) {
      const label = document.createElement("label");
      label.textContent = `${key}: `;
      const input = document.createElement("input");
      input.type = "number";
      input.value = fight.odds[key];
      input.dataset.key = key;
      input.dataset.fightIndex = fightIndex;
      label.appendChild(input);
      section.appendChild(label);
    }
    adminInputsContainer.appendChild(section);
  });
}

// --- BET SLIP LOGIC ---
function toggleBet(btn, fightIndex, key) {
  const fight = fights[fightIndex];
  const odds = fight.odds[key];
  const name = btn.textContent.split("<")[0].trim();

  if (btn.classList.contains("active")) {
    btn.classList.remove("active");
    selectedBets = selectedBets.filter((b) => b.key !== key);
  } else {
    btn.classList.add("active");
    selectedBets.push({ fightIndex, key, name, odds });
  }

  updateSlip();
}

function updateSlip() {
  betList.innerHTML = "";
  let totalDecimal = 1;

  selectedBets.forEach((bet) => {
    const li = document.createElement("li");
    li.textContent = `${bet.name} (${bet.odds > 0 ? "+" : ""}${bet.odds})`;
    betList.appendChild(li);
    totalDecimal *= americanToDecimal(bet.odds);
  });

  if (!selectedBets.length) {
    totalOddsEl.textContent = "—";
    payoutEl.textContent = "—";
    return;
  }

  const stake = parseFloat(stakeInput.value || 0);
  payoutEl.textContent = `$${(stake * totalDecimal).toFixed(2)}`;
  totalOddsEl.textContent = totalDecimal.toFixed(2);
}

// --- EVENT LISTENERS ---
stakeInput.addEventListener("input", updateSlip);
clearBtn.addEventListener("click", () => {
  selectedBets = [];
  document
    .querySelectorAll(".odd")
    .forEach((b) => b.classList.remove("active"));
  updateSlip();
});

updateBtn.addEventListener("click", () => {
  adminInputsContainer.querySelectorAll("input").forEach((input) => {
    const fightIndex = input.dataset.fightIndex;
    const key = input.dataset.key;
    fights[fightIndex].odds[key] = parseInt(input.value);
  });
  renderFights();
  updateSlip();
});

// --- INITIAL RENDER ---
renderFights();
renderAdmin();