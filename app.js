const nombreUsagersInput = document.getElementById("nombre-usagers");
const genererUsagersBtn = document.getElementById("generer-usagers");
const ajouterUsagerGlobalBtn = document.getElementById("ajouter-usager-global");
const formUsagers = document.getElementById("form-usagers");
const resultatsUsagers = document.getElementById("resultats-usagers");
const totalGlobalElement = document.getElementById("total-global");

let compteurUsager = 0;

function convertirEnMinutes(duree) {
  if (!duree || typeof duree !== "string") return NaN;

  const texte = duree.toLowerCase().replace(/\s/g, "");
  const match = texte.match(/^(\d+)h(\d{1,2})?$/);

  if (!match) return NaN;

  const heures = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;

  if (minutes >= 60) return NaN;

  return heures * 60 + minutes;
}

function convertirEnFormatHeure(totalMinutes) {
  const heures = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${heures}h${String(minutes).padStart(2, "0")}`;
}

function nettoyerValeurPassage(valeur) {
  if (!valeur) return "";

  let texte = valeur.toLowerCase();

  // Autoriser seulement chiffres et h
  texte = texte.replace(/[^0-9h]/g, "");

  // Garder un seul h
  const premierH = texte.indexOf("h");
  if (premierH !== -1) {
    texte =
      texte.slice(0, premierH + 1) +
      texte.slice(premierH + 1).replace(/h/g, "");
  }

  return texte;
}

function gererSaisiePassage(event) {
  const input = event.target;
  input.value = nettoyerValeurPassage(input.value);
  calculerEtAfficher();
}

function renumeroterPassages(container) {
  const rows = container.querySelectorAll(".passage-row");

  rows.forEach((row, index) => {
    const label = row.querySelector(".passage-label");
    label.textContent = `Passage ${index + 1}`;
  });
}

function creerInputPassage(usagerId, passageIndex) {
  const row = document.createElement("div");
  row.className = "passage-row";

  row.innerHTML = `
    <span class="passage-label">Passage ${passageIndex + 1}</span>
    <input
      type="text"
      class="passage-input"
      placeholder="Ex : 2h30"
      inputmode="text"
      autocomplete="off"
      data-usager-id="${usagerId}"
    />
    <button type="button" class="danger supprimer-passage-btn">Supprimer</button>
  `;

  const input = row.querySelector(".passage-input");
  input.addEventListener("input", gererSaisiePassage);

  const deleteBtn = row.querySelector(".supprimer-passage-btn");
  deleteBtn.addEventListener("click", () => {
    const container = row.parentElement;
    row.remove();
    renumeroterPassages(container);
    calculerEtAfficher();
  });

  return row;
}

function creerCarteUsager() {
  const usagerId = compteurUsager++;
  const card = document.createElement("section");
  card.className = "usager-card";
  card.dataset.usagerId = usagerId;

  card.innerHTML = `
    <div class="usager-top">
      <div class="usager-top-left">
        <label for="nom-usager-${usagerId}">Nom de l’usager</label>
        <input
          type="text"
          id="nom-usager-${usagerId}"
          class="nom-usager-input"
          placeholder="Ex : Mme Dupont"
        />
      </div>

      <div class="usager-top-right">
        <button type="button" class="secondary ajouter-passage-btn">+ Passage</button>
        <button type="button" class="danger supprimer-usager-btn">Supprimer l’usager</button>
      </div>
    </div>

    <div class="passages-container"></div>
    <p class="help-text">Format autorisé : 1h, 2h30, 0h45</p>
  `;

  const passagesContainer = card.querySelector(".passages-container");

  passagesContainer.appendChild(creerInputPassage(usagerId, 0));
  passagesContainer.appendChild(creerInputPassage(usagerId, 1));

  const addPassageBtn = card.querySelector(".ajouter-passage-btn");
  addPassageBtn.addEventListener("click", () => {
    const count = passagesContainer.querySelectorAll(".passage-row").length;
    passagesContainer.appendChild(creerInputPassage(usagerId, count));
    calculerEtAfficher();
  });

  const deleteUsagerBtn = card.querySelector(".supprimer-usager-btn");
  deleteUsagerBtn.addEventListener("click", () => {
    card.remove();
    calculerEtAfficher();
  });

  const nomInput = card.querySelector(".nom-usager-input");
  nomInput.addEventListener("input", calculerEtAfficher);

  return card;
}

function genererFormulaireUsagers() {
  const nombre = parseInt(nombreUsagersInput.value, 10);

  formUsagers.innerHTML = "";
  viderResultats();

  if (isNaN(nombre) || nombre <= 0) {
    alert("Veuillez saisir un nombre d’usagers valide.");
    return;
  }

  for (let i = 0; i < nombre; i++) {
    formUsagers.appendChild(creerCarteUsager());
  }

  calculerEtAfficher();
}

function ajouterUsager() {
  formUsagers.appendChild(creerCarteUsager());
  calculerEtAfficher();
}

function recupererDonneesFormulaire() {
  const cartes = document.querySelectorAll(".usager-card");
  const usagers = [];

  cartes.forEach((carte, index) => {
    const nomInput = carte.querySelector(".nom-usager-input");
    const nom = nomInput.value.trim() || `Usager ${index + 1}`;

    const passageInputs = carte.querySelectorAll(".passage-input");
    const passages = [];

    passageInputs.forEach((input) => {
      const valeur = input.value.trim();
      if (valeur !== "") {
        passages.push(valeur);
      }
    });

    usagers.push({
      nom,
      passages
    });
  });

  return usagers;
}

function viderResultats() {
  resultatsUsagers.innerHTML = `
    <p class="empty-state">Les résultats s’afficheront ici.</p>
  `;
  totalGlobalElement.textContent = "0h00";
}

function afficherResultats(usagers) {
  resultatsUsagers.innerHTML = "";

  if (usagers.length === 0) {
    viderResultats();
    return;
  }

  let totalGeneral = 0;

  usagers.forEach((usager) => {
    let totalUsager = 0;
    let erreurFormat = false;

    usager.passages.forEach((passage) => {
      const minutes = convertirEnMinutes(passage);

      if (isNaN(minutes)) {
        erreurFormat = true;
      } else {
        totalUsager += minutes;
      }
    });

    totalGeneral += totalUsager;

    const item = document.createElement("div");
    item.className = "result-item";

    item.innerHTML = `
      <div class="result-name">${usager.nom}</div>
      <div class="result-meta">Nombre de passages : ${usager.passages.length}</div>
      <div class="result-total">Total : ${convertirEnFormatHeure(totalUsager)}</div>
      ${
        erreurFormat
          ? `<div class="error-text">Un ou plusieurs passages ont un format invalide.</div>`
          : ""
      }
    `;

    resultatsUsagers.appendChild(item);
  });

  totalGlobalElement.textContent = convertirEnFormatHeure(totalGeneral);
}

function calculerEtAfficher() {
  const usagers = recupererDonneesFormulaire();
  afficherResultats(usagers);
  console.log("JSON du mois :", JSON.stringify(usagers, null, 2));
}

genererUsagersBtn.addEventListener("click", genererFormulaireUsagers);
ajouterUsagerGlobalBtn.addEventListener("click", ajouterUsager);