const STORAGE_KEY = "ecogrid_2036_state_v1";
const CO2_FACTOR = 0.45; // kg CO2 par kWh (paramètre modifiable selon mix local)
const HORIZON_MONTHS = 12 * 10; // ~10 ans vers 2036 (projection mensuelle simplifiée)

const DEFAULT_READINGS = [
  { id: "r1", zone: "Salle informatique", category: "Bureau / Équipement IT", kwh: 26.4, offpeakPct: 15 },
  { id: "r2", zone: "Climatisation bureaux", category: "Climatisation / Thermique", kwh: 22.0, offpeakPct: 10 },
  { id: "r3", zone: "Éclairage couloirs & classes", category: "Établissement / École", kwh: 11.5, offpeakPct: 45 },
  { id: "r4", zone: "Équipements domestiques", category: "Foyer / Éclairage", kwh: 8.2, offpeakPct: 55 }
];

let state = {
  threshold: 18,
  reductionPct: 20,
  readings: [...DEFAULT_READINGS]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.readings)) {
        state = {
          threshold: Number(parsed.threshold) || 18,
          reductionPct: Number(parsed.reductionPct) || 20,
          readings: parsed.readings
        };
      }
    }
  } catch (err) {
    console.warn("Lecture localStorage impossible :", err);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Sauvegarde localStorage impossible :", err);
  }
}

function formatNum(val, decimals = 1) {
  return Number(val).toLocaleString("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function render() {
  const totalKwh = state.readings.reduce((acc, r) => acc + r.kwh, 0);
  const totalCo2 = totalKwh * CO2_FACTOR;
  const peakItems = state.readings.filter((r) => r.kwh > state.threshold);

  const ratio = state.reductionPct / 100;
  const savedPerCycleKwh = totalKwh * ratio;
  const projected2036Kwh = savedPerCycleKwh * HORIZON_MONTHS;
  const projected2036Co2 = projected2036Kwh * CO2_FACTOR;

  // KPIs
  document.getElementById("kpi-kwh").textContent = `${formatNum(totalKwh)} kWh`;
  document.getElementById("kpi-co2").textContent = `${formatNum(totalCo2)} kg CO₂`;
  document.getElementById("kpi-factor").textContent = `Facteur : ${formatNum(CO2_FACTOR, 2)} kg CO₂/kWh`;
  document.getElementById("kpi-peaks").textContent = `${peakItems.length} zone${peakItems.length > 1 ? "s" : ""}`;
  document.getElementById("kpi-threshold").textContent = `Seuil d'alerte : ${formatNum(state.threshold)} kWh`;
  document.getElementById("kpi-2036").textContent = `${formatNum(projected2036Kwh, 0)} kWh`;
  document.getElementById("kpi-co2-2036").textContent = `${formatNum(projected2036Co2, 0)} kg CO₂ évités`;

  // Contrôles
  document.getElementById("reduction-val").textContent = `${state.reductionPct}%`;
  document.getElementById("reduction-range").value = state.reductionPct;
  document.getElementById("threshold-input").value = state.threshold;

  // Résumé simulation
  document.getElementById("sim-summary").innerHTML = `
    Avec <strong>${state.reductionPct}%</strong> d'optimisation, vous économisez
    <strong>${formatNum(savedPerCycleKwh)} kWh</strong> (${formatNum(savedPerCycleKwh * CO2_FACTOR)} kg CO₂) par cycle,
    soit environ <strong>${formatNum(projected2036Kwh, 0)} kWh</strong> et
    <strong>${formatNum(projected2036Co2, 0)} kg CO₂</strong> évités sur l'horizon projeté vers 2036.
  `;

  // Graphique barres
  const maxKwh = Math.max(state.threshold, ...state.readings.map((r) => r.kwh), 1);
  const chartEl = document.getElementById("chart-container");
  chartEl.innerHTML = state.readings
    .map((r) => {
      const widthPct = Math.min(100, (r.kwh / maxKwh) * 100);
      const isPeak = r.kwh > state.threshold;
      return `
        <div class="bar-row">
          <span title="${r.zone}">${r.zone}</span>
          <div class="bar-track">
            <div class="bar-fill ${isPeak ? "bar-fill--peak" : ""}" style="width: ${widthPct}%"></div>
          </div>
          <span>${formatNum(r.kwh)} kWh</span>
        </div>
      `;
    })
    .join("");

  // Recommandations
  const recEl = document.getElementById("recommendations-list");
  const recs = [];

  if (peakItems.length > 0) {
    const names = peakItems.map((p) => p.zone).join(", ");
    recs.push(`<strong>Délestage &amp; pic :</strong> Surveillez <em>${names}</em> qui dépassent ${formatNum(state.threshold)} kWh.`);
  } else {
    recs.push(`<strong>Stabilité :</strong> Aucune zone ne dépasse le seuil actuel de ${formatNum(state.threshold)} kWh.`);
  }

  const lowOffpeak = state.readings.filter((r) => r.offpeakPct < 25);
  if (lowOffpeak.length > 0) {
    recs.push(
      `<strong>Plages horaires :</strong> Déplacez une partie des charges de <em>${lowOffpeak.map((x) => x.zone).join(", ")}</em> vers les heures creuses.`
    );
  }

  recs.push("<strong>Veille &amp; sobriété :</strong> Coupez les écrans, chargeurs et équipements non critiques en fin d'activité.");
  recEl.innerHTML = recs.map((item) => `<li>${item}</li>`).join("");

  // Tableau
  const tbody = document.getElementById("readings-tbody");
  tbody.innerHTML = state.readings
    .map((r) => {
      const isPeak = r.kwh > state.threshold;
      return `
        <tr>
          <td><strong>${r.zone}</strong></td>
          <td>${r.category}</td>
          <td>${formatNum(r.kwh)} kWh</td>
          <td>${formatNum(r.kwh * CO2_FACTOR)} kg</td>
          <td>${r.offpeakPct}%</td>
          <td>
            <span class="tag ${isPeak ? "tag--peak" : "tag--ok"}">
              ${isPeak ? "Pic / À optimiser" : "Normal"}
            </span>
          </td>
          <td>
            <button type="button" class="btn-danger-sm" data-id="${r.id}">Supprimer</button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      state.readings = state.readings.filter((item) => item.id !== id);
      saveState();
      render();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  render();

  document.getElementById("reduction-range").addEventListener("input", (e) => {
    state.reductionPct = Number(e.target.value);
    saveState();
    render();
  });

  document.getElementById("threshold-input").addEventListener("change", (e) => {
    const val = Number(e.target.value);
    if (val > 0) {
      state.threshold = val;
      saveState();
      render();
    }
  });

  document.getElementById("reading-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const zone = document.getElementById("zone-name").value.trim();
    const category = document.getElementById("zone-type").value;
    const kwh = Number(document.getElementById("kwh-value").value);
    const offpeakPct = Number(document.getElementById("offpeak-share").value);

    if (!zone || !(kwh > 0)) return;

    state.readings.push({
      id: `r_${Date.now()}`,
      zone,
      category,
      kwh,
      offpeakPct: Math.min(100, Math.max(0, offpeakPct))
    });

    saveState();
    render();
    e.target.reset();
    document.getElementById("offpeak-share").value = 30;
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    state = {
      threshold: 18,
      reductionPct: 20,
      readings: [...DEFAULT_READINGS]
    };
    saveState();
    render();
  });

  document.getElementById("btn-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ecogrid-2036-releves.json";
    a.click();
    URL.revokeObjectURL(url);
  });
});
