const detail = document.querySelector(".kniha-detail-info");
const rezervacneTlacidlo = detail?.querySelector(".kniha-rezervovat");
const nazovKnihy = detail?.querySelector("h1")?.textContent.trim();
const stavKnihy = detail?.querySelector(".kniha-status");

if (rezervacneTlacidlo && nazovKnihy && stavKnihy) {
  const akcia = stavKnihy.classList.contains("dostupna")
    ? {
        nadpis: "Rezervovať knihu",
        tlacidlo: "Potvrdiť rezerváciu",
        potvrdenie: `Ďakujeme za Váš záujem o rezerváciu titulu „${nazovKnihy}“. V skutočnej prevádzke by bol titul rezervovaný a pripravený na osobné prevzatie. Toto je iba ukážka — rezervácia nebola vytvorená, nič sa neodoslalo ani neuložilo.`
      }
    : stavKnihy.classList.contains("poziciana")
      ? {
          nadpis: "Zaradenie do poradovníka",
          tlacidlo: "Potvrdiť zaradenie",
          potvrdenie: `Ďakujeme za Váš záujem o titul „${nazovKnihy}“. Momentálne je vypožičaný inou osobou. V skutočnom systéme by ste sa po jeho sprístupnení dozvedeli, že je opäť k dispozícii. Toto je iba ukážka — požiadavka sa neodoslala ani neuložila.`
        }
      : stavKnihy.classList.contains("nedostupna")
        ? {
            nadpis: "Požiadať o dostupnosť",
            tlacidlo: "Potvrdiť ukážku",
            potvrdenie: `Ďakujeme za Váš záujem o titul „${nazovKnihy}“. Momentálne nie je k dispozícii a jeho zabezpečenie môže trvať dlhšie. V skutočnom systéme by Vás knižnica po získaní titulu kontaktovala. Toto je iba ukážka — žiadosť sa neodoslala ani neuložila.`
          }
        : null;

  if (akcia) {
    const dialog = document.createElement("dialog");
    const nadpis = document.createElement("h2");
    const sprava = document.createElement("p");
    const formular = document.createElement("form");
    const zrusit = document.createElement("button");
    const potvrdit = document.createElement("button");
    let dokoncene = false;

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

    rezervacneTlacidlo.addEventListener("click", () => {
      dokoncene = false;
      nadpis.textContent = akcia.nadpis;
      sprava.textContent = `Titul „${nazovKnihy}“. Toto je iba ukážka; požiadavka sa neodošle ani neuloží.`;
      potvrdit.textContent = akcia.tlacidlo;
      zrusit.hidden = false;
      dialog.showModal();
    });

    zrusit.addEventListener("click", () => dialog.close());
    formular.addEventListener("submit", (event) => {
      event.preventDefault();

      if (dokoncene) {
        dialog.close();
        return;
      }

      dokoncene = true;
      sprava.textContent = akcia.potvrdenie;
      potvrdit.textContent = "Zavrieť";
      zrusit.hidden = true;
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
}
