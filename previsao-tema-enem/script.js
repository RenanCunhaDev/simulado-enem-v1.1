let themes = [];
let currentIndex = 0; // Rastreia o índice atual para exibir os próximos 5 temas

// Carregar exemplo do arquivo JSON
async function resetToExample() {
  const res = await fetch("themes.json");
  themes = await res.json();
}

const resultArea = document.getElementById("resultArea");
const predictBtn = document.getElementById("predictBtn");
const simulateBtn = document.getElementById("simulateBtn");
const topN = document.getElementById("topN");

// Função para embaralhar array (Fisher-Yates shuffle)
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Exibir 5 temas por vez
function predictOne() {
  if (themes.length === 0) {
    resultArea.innerHTML = '<div class="alert alert-danger">Nenhum tema disponível.</div>';
    return;
  }

  // Embaralhar temas apenas na primeira exibição ou quando reiniciar
  if (currentIndex === 0) {
    themes = shuffle([...themes]); // Cria uma cópia para não modificar o original
  }

  // Selecionar os próximos 5 temas
  const endIndex = Math.min(currentIndex + 5, themes.length);
  const selectedThemes = themes.slice(currentIndex, endIndex);

  // Exibir os temas selecionados
  resultArea.innerHTML = selectedThemes
    .map(
      (t) => `
    <div class="card p-2 mt-1 d-flex justify-content-between">
      <div>
        <strong>${t.title}</strong>
        <div class="small text-muted">${t.desc || ""}</div>
      </div>
      <div class="badge bg-primary align-self-center">Peso: ${t.weight}</div>
    </div>
  `
    )
    .join("");

  // Atualizar o índice para o próximo grupo
  currentIndex = endIndex;
  if (currentIndex >= themes.length) {
    currentIndex = 0; // Reiniciar quando acabar
  }
}

// Escolher um tema com base no peso
function weightedPick() {
  const pool = themes.filter((t) => t.weight > 0);
  const total = pool.reduce((s, t) => s + t.weight, 0);
  if (total === 0) return null;
  let r = Math.random() * total;
  for (const t of pool) {
    r -= t.weight;
    if (r <= 0) return t;
  }
  return pool[pool.length - 1];
}

// Simular várias vezes e calcular probabilidades
function simulateTrials(trials = 10000) {
  const counts = {};
  for (let i = 0; i < trials; i++) {
    const pick = weightedPick();
    if (!pick) break;
    counts[pick.title] = (counts[pick.title] || 0) + 1;
  }
  const arr = Object.keys(counts)
    .map((k) => ({
      title: k,
      pct: (counts[k] / trials) * 100,
    }))
    .sort((a, b) => b.pct - a.pct);

  const n = Number(topN.value) || arr.length;
  resultArea.innerHTML = arr
    .slice(0, n)
    .map(
      (a) =>
        `<div class="card p-2 mt-1 d-flex justify-content-between">
      <div>${a.title}</div><div>${a.pct.toFixed(2)}%</div>
    </div>`
    )
    .join("");
}

predictBtn.addEventListener("click", predictOne);
simulateBtn.addEventListener("click", () => simulateTrials(10000));

resetToExample();