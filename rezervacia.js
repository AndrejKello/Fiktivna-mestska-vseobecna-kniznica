const polozkyRezervacie = [
  ...document.querySelectorAll(".kniha-detail-info"),
  ...document.querySelectorAll(".rezervacia-kniha")
];
const rezervacneTlacidla = polozkyRezervacie.map((polozka) => ({
  polozka,
  tlacidlo: polozka.querySelector(".kniha-rezervovat"),
  nazov: polozka.querySelector("h1, h2")?.textContent.trim(),
  stav: polozka.querySelector(".kniha-status")
})).filter(({ tlacidlo, nazov, stav }) => tlacidlo && nazov && stav);

function vytvorAkciu(nazovKnihy, stavKnihy) {
  if (stavKnihy.classList.contains("dostupna")) {
    return {
      nadpis: "Rezervovať knihu",
      tlacidlo: "Potvrdiť rezerváciu",
      potvrdenie: `Ďakujeme za Váš záujem o rezerváciu titulu „${nazovKnihy}“. V skutočnej prevádzke by bol titul rezervovaný a pripravený na osobné prevzatie. Toto je iba ukážka — rezervácia nebola vytvorená, nič sa neodoslalo ani neuložilo.`
    };
  }

  if (stavKnihy.classList.contains("poziciana")) {
    return {
      nadpis: "Zaradenie do poradovníka",
      tlacidlo: "Potvrdiť zaradenie",
      potvrdenie: `Ďakujeme za Váš záujem o titul „${nazovKnihy}“. Momentálne je vypožičaný inou osobou. V skutočnom systéme by ste sa po jeho sprístupnení dozvedeli, že je opäť k dispozícii. Toto je iba ukážka — požiadavka sa neodoslala ani neuložila.`
    };
  }

  if (stavKnihy.classList.contains("nedostupna")) {
    return {
      nadpis: "Požiadať o dostupnosť",
      tlacidlo: "Potvrdiť ukážku",
      potvrdenie: `Ďakujeme za Váš záujem o titul „${nazovKnihy}“. Momentálne nie je k dispozícii a jeho zabezpečenie môže trvať dlhšie. V skutočnom systéme by Vás knižnica po získaní titulu kontaktovala. Toto je iba ukážka — žiadosť sa neodoslala ani neuložila.`
    };
  }

  return null;
}

if (rezervacneTlacidla.length) {
  const dialog = document.createElement("dialog");
  const nadpis = document.createElement("h2");
  const sprava = document.createElement("p");
  const formular = document.createElement("form");
  const zrusit = document.createElement("button");
  const potvrdit = document.createElement("button");
  let dokoncene = false;
  let potvrdenie = "";

  dialog.className = "rezervacia-dialog";
  dialog.setAttribute("aria-labelledby", "rezervacia-dialog-nadpis");
  nadpis.id = "rezervacia-dialog-nadpis";
  sprava.setAttribute("aria-live", "polite");
  formular.method = "dialog";
  zrusit.type = "button";
  zrusit.className = "rezervacia-zrusit";
  zrusit.textContent = "Zrušiť";
  potvrdit.type = "submit";
  potvrdit.className = "rezervacia-potvrdit";

  formular.append(zrusit, potvrdit);
  dialog.append(nadpis, sprava, formular);
  document.body.append(dialog);

  rezervacneTlacidla.forEach(({ tlacidlo, nazov, stav }) => {
    const akcia = vytvorAkciu(nazov, stav);
    if (!akcia) return;

    tlacidlo.addEventListener("click", () => {
      dokoncene = false;
      potvrdenie = akcia.potvrdenie;
      nadpis.textContent = akcia.nadpis;
      sprava.textContent = `Titul „${nazov}“. Toto je iba ukážka; požiadavka sa neodošle ani neuloží.`;
      potvrdit.textContent = akcia.tlacidlo;
      zrusit.hidden = false;
      dialog.showModal();
    });
  });

  zrusit.addEventListener("click", () => dialog.close());
  formular.addEventListener("submit", (event) => {
    event.preventDefault();

    if (dokoncene) {
      dialog.close();
      return;
    }

    dokoncene = true;
    sprava.textContent = potvrdenie;
    potvrdit.textContent = "Zavrieť";
    zrusit.hidden = true;
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const vyhladavanie = document.querySelector("#rezervacia-hladaj");
const filterDostupnosti = document.querySelector("#rezervacia-dostupnost");
const pocetVysledkov = document.querySelector("#rezervacia-pocet");
const bezVysledkov = document.querySelector("#rezervacia-bez-vysledkov");
const kartyKnih = [...document.querySelectorAll(".rezervacia-kniha")];

if (vyhladavanie && filterDostupnosti && pocetVysledkov) {
  function normalizuj(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("sk");
  }

  function filtrujKnihy() {
    const hladanyText = normalizuj(vyhladavanie.value.trim());
    let viditelnych = 0;

    kartyKnih.forEach((karta) => {
      const nazov = karta.dataset.nazov || "";
      const autor = karta.dataset.autor || "";
      const stav = karta.dataset.dostupnost || "";
      const zhodujeText = !hladanyText || normalizuj(`${nazov} ${autor}`).includes(hladanyText);
      const zhodujeDostupnost = !filterDostupnosti.value || stav === filterDostupnosti.value;
      const viditelna = zhodujeText && zhodujeDostupnost;

      karta.hidden = !viditelna;
      if (viditelna) viditelnych++;
    });

    const mnozneCislo = viditelnych === 1 ? "titul" : viditelnych >= 2 && viditelnych <= 4 ? "tituly" : "titulov";
    pocetVysledkov.textContent = `${viditelnych} ${mnozneCislo}`;
    if (bezVysledkov) bezVysledkov.hidden = viditelnych !== 0;
  }

  vyhladavanie.addEventListener("input", filtrujKnihy);
  filterDostupnosti.addEventListener("change", filtrujKnihy);
}
