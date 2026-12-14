const todo_container = document.querySelector(".todo_container");
const task_input = document.querySelector(".task_input");
const btn_add = document.querySelector(".btn_add");
const task_list = document.querySelector(".task_list");
const completed_list = document.querySelector(".completed_list");

const btn_zi = document.getElementById("btn-zi");
const text_zi_buton = document.querySelector(".text-zi");
const calendar_container = document.getElementById("calendar-container");

// Elemente Modal Sfaturi
const btn_deschide_sfaturi = document.getElementById("btn-deschide-sfaturi");
const btn_inchide_sfaturi = document.getElementById("btn-inchide-sfaturi");
const modal_sfaturi = document.getElementById("modal-sfaturi");

// Elemente Export, Contacte & Mesaje Trimise
const lista_butoane_prietene = document.getElementById("lista-butoane-prietene");
const btn_copiaza_lista = document.getElementById("btn-copiaza-lista");
const mesaj_confirmare_export = document.getElementById("mesaj-confirmare-export");

const btn_toggle_contact = document.getElementById("btn-toggle-contact");
const zona_contact_nou = document.getElementById("zona-contact-nou");
const input_nume_contact = document.getElementById("input-nume-contact");
const btn_salveaza_contact = document.getElementById("btn-salveaza-contact");

const lista_mesaje_trimise = document.getElementById("lista-mesaje-trimise");
const contor_trimise = document.getElementById("contor-trimise");
const btn_goleste_trimise = document.getElementById("btn-goleste-trimise");

// =====================================================================================
//         Logica Pagină Separată (Modal) pentru Sfaturi Organizare
// =====================================================================================
btn_deschide_sfaturi.addEventListener("click", () => {
  modal_sfaturi.classList.add("deschis");
});

btn_inchide_sfaturi.addEventListener("click", () => {
  modal_sfaturi.classList.remove("deschis");
});

modal_sfaturi.addEventListener("click", (event) => {
  if (event.target === modal_sfaturi) {
    modal_sfaturi.classList.remove("deschis");
  }
});

// =====================================================================================
//         Inițializare Dată & Curățare automată la schimbarea lunii
// =====================================================================================
const acum = new Date();
const an = acum.getFullYear();
const luna = acum.getMonth();
const ziuaDeAzi = acum.getDate();

const numeLunaScurt = acum.toLocaleString('ro-RO', { month: 'long' });
const numeLunaCapitalizat = numeLunaScurt.charAt(0).toUpperCase() + numeLunaScurt.slice(1);

const cheieLunaCurenta = an + "-" + luna;
const lunaSalvata = localStorage.getItem("luna_activa");

if (lunaSalvata !== cheieLunaCurenta) {
  localStorage.removeItem("sarcini_lunare");
  localStorage.setItem("luna_activa", cheieLunaCurenta);
}

let toateSarcinile = JSON.parse(localStorage.getItem("sarcini_lunare")) || {};

let ziSelectata = ziuaDeAzi;
text_zi_buton.textContent = ziSelectata + " " + numeLunaCapitalizat;

// =====================================================================================
//         Adaptare vizuală mobil: Input mare la tastare
// =====================================================================================
task_input.addEventListener("focus", () => {
  task_input.classList.add("input-activ");
});

task_input.addEventListener("blur", () => {
  task_input.classList.remove("input-activ");
});

// =====================================================================================
//         Funcție pentru micșorare calendar + centrare automată pe ziua portocalie
// =====================================================================================
function centreazaZiuaInBanda(zi) {
  const elZi = document.querySelector(`.zi-calendar[data-zi="${zi}"]`);
  const zileContainer = document.getElementById('zile-calendar');
  if (elZi && zileContainer) {
    const offsetStanga = elZi.offsetLeft - (zileContainer.clientWidth / 2) + (elZi.clientWidth / 2);
    zileContainer.scrollTo({
      left: Math.max(0, offsetStanga),
      behavior: "smooth"
    });
  }
}

function actualizeazaStareCompactaCalendar(zi) {
  const sarciniInZi = toateSarcinile[zi] || [];
  if (sarciniInZi.length > 0 && calendar_container.classList.contains("afisat")) {
    calendar_container.classList.add("calendar-compact");
    setTimeout(() => {
      centreazaZiuaInBanda(zi);
    }, 150);
  } else {
    calendar_container.classList.remove("calendar-compact");
  }
}

// =====================================================================================
//         Funcții pentru salvare și afișare (Lista Activă + Bazinul Finalizate)
// =====================================================================================
function salveazaInLocalStorage() {
  localStorage.setItem("sarcini_lunare", JSON.stringify(toateSarcinile));
  actualizeazaIndicatoriCalendar();
}

function afiseazaSarciniPentruZi(zi) {
  task_list.innerHTML = "";
  completed_list.innerHTML = "";

  const sarciniZi = toateSarcinile[zi] || [];

  sarciniZi.forEach((sarcina, index) => {
    const li = document.createElement("li");

    const zonaStanga = document.createElement("div");
    zonaStanga.classList.add("sarcina-stanga");

    if (!sarcina.completat) {
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.classList.add("checkbox-export");
      checkbox.dataset.textSarcina = sarcina.text;
      zonaStanga.appendChild(checkbox);
    }

    const spanText = document.createElement("span");
    spanText.textContent = sarcina.text + " — [" + zi + " " + numeLunaCapitalizat + "]";
    zonaStanga.appendChild(spanText);
    li.appendChild(zonaStanga);

    const zonaButoane = document.createElement("div");
    zonaButoane.classList.add("actiuni-sarcina");

    const toggleBtn = document.createElement("button");
    if (sarcina.completat) {
      toggleBtn.textContent = "↩ Refă";
      toggleBtn.classList.add("btn-refa");
    } else {
      toggleBtn.textContent = "✓ Facut";
      toggleBtn.classList.add("btn-gata");
    }

    toggleBtn.addEventListener("click", () => {
      toateSarcinile[zi][index].completat = !toateSarcinile[zi][index].completat;
      salveazaInLocalStorage();
      afiseazaSarciniPentruZi(zi);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Șterge";
    deleteBtn.classList.add("btn-sterge");

    deleteBtn.addEventListener("click", () => {
      toateSarcinile[zi].splice(index, 1);
      salveazaInLocalStorage();
      afiseazaSarciniPentruZi(zi);
      actualizeazaStareCompactaCalendar(zi);
    });

    zonaButoane.appendChild(toggleBtn);
    zonaButoane.appendChild(deleteBtn);
    li.appendChild(zonaButoane);

    if (sarcina.completat) {
      completed_list.appendChild(li);
    } else {
      task_list.appendChild(li);
    }
  });
}

// =====================================================================================
//         Gestionare Contacte (Maria, Ioana, Angela + contacte noi)
// =====================================================================================
let contactePrietene = JSON.parse(localStorage.getItem("contacte_prietene")) || ["Maria", "Ioana", "Angela"];
let istoricMesaje = JSON.parse(localStorage.getItem("mesaje_interne_trimise")) || [];

function randeazaContacte() {
  lista_butoane_prietene.innerHTML = "";

  contactePrietene.forEach((nume, index) => {
    const wrapper = document.createElement("div");
    wrapper.classList.add("wrapper-btn-prietena");

    const btnTrimite = document.createElement("button");
    btnTrimite.type = "button";
    btnTrimite.classList.add("btn-prietena");
    btnTrimite.textContent = "📲 Trimite lui " + nume;

    btnTrimite.addEventListener("click", () => {
      trimiteListaCatre(nume);
    });

    const btnSterge = document.createElement("button");
    btnSterge.type = "button";
    btnSterge.classList.add("btn-sterge-contact");
    btnSterge.textContent = "×";
    btnSterge.title = "Șterge contactul " + nume;

    btnSterge.addEventListener("click", () => {
      if (confirm("Sigur vrei să ștergi contactul " + nume + "?")) {
        contactePrietene.splice(index, 1);
        localStorage.setItem("contacte_prietene", JSON.stringify(contactePrietene));
        randeazaContacte();
      }
    });

    wrapper.appendChild(btnTrimite);
    wrapper.appendChild(btnSterge);
    lista_butoane_prietene.appendChild(wrapper);
  });
}

btn_toggle_contact.addEventListener("click", () => {
  const esteAscuns = zona_contact_nou.style.display === "none";
  zona_contact_nou.style.display = esteAscuns ? "flex" : "none";
  lista_butoane_prietene.classList.toggle("mod-editare", esteAscuns);
  btn_toggle_contact.textContent = esteAscuns ? "✓ Gata editarea" : "+ / Editează";

  if (esteAscuns) {
    input_nume_contact.focus();
  }
});

btn_salveaza_contact.addEventListener("click", () => {
  const numeNou = input_nume_contact.value.trim();
  if (numeNou !== "" && !contactePrietene.includes(numeNou)) {
    contactePrietene.push(numeNou);
    localStorage.setItem("contacte_prietene", JSON.stringify(contactePrietene));
    randeazaContacte();
    input_nume_contact.value = "";
    zona_contact_nou.style.display = "none";
    lista_butoane_prietene.classList.remove("mod-editare");
    btn_toggle_contact.textContent = "+ / Editează";
  }
});

// =====================================================================================
//         Logica de Export & Panou Mesaje Trimise (100% intern, fără WhatsApp)
// =====================================================================================
function obtineTextDeTrimis(numeDestinatar) {
  const sarciniZi = (toateSarcinile[ziSelectata] || []).filter(s => !s.completat);
  if (sarciniZi.length === 0) return null;

  const bifate = Array.from(document.querySelectorAll(".checkbox-export:checked"))
.map(cb => cb.dataset.textSarcina);
const listaFinala = bifate.length > 0 ? bifate : sarciniZi.map(s => s.text);
const salut = numeDestinatar ? "Bună " + numeDestinatar + "! " : "Bună! ";
const antet = salut + "Uite lista pentru " + ziSelectata + " " + numeLunaCapitalizat + ":\n";
const elemente = listaFinala.map(item => "• " + item).join("\n");
return antet + elemente;
}
function trimiteListaCatre(numePrietena) {
const mesaj = obtineTextDeTrimis(numePrietena);
if (!mesaj) {
mesaj_confirmare_export.textContent = "Nu există sarcini active în această zi pentru a fi trimise.";
return;
}
const pachetMesaj = {
destinatar: numePrietena,
dataLista: ziSelectata + " " + numeLunaCapitalizat,
continut: mesaj,
trimisLa: new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
};
istoricMesaje.unshift(pachetMesaj);
localStorage.setItem("mesaje_interne_trimise", JSON.stringify(istoricMesaje));
randeazaMesajeTrimise();
navigator.clipboard.writeText(mesaj).catch(() => {});
mesaj_confirmare_export.textContent = "✅ Lista a fost trimisă către " + numePrietena + " (și copiată în clipboard)!";
}
function randeazaMesajeTrimise() {
contor_trimise.textContent = istoricMesaje.length;
lista_mesaje_trimise.innerHTML = "";
if (istoricMesaje.length === 0) {
lista_mesaje_trimise.innerHTML = "Niciun mesaj trimis încă.";
return;
}
istoricMesaje.forEach(msg => {
const li = document.createElement("li");
li.classList.add("mesaj-trimis-card");
const meta = document.createElement("div");
meta.classList.add("mesaj-trimis-meta");
meta.textContent = "Către: " + msg.destinatar + " • Ora " + msg.trimisLa;
const text = document.createElement("div");
text.classList.add("mesaj-trimis-text");
text.textContent = msg.continut;
li.appendChild(meta);
li.appendChild(text);
lista_mesaje_trimise.appendChild(li);
});
}
btn_goleste_trimise.addEventListener("click", () => {
istoricMesaje = [];
localStorage.removeItem("mesaje_interne_trimise");
randeazaMesajeTrimise();
});
btn_copiaza_lista.addEventListener("click", () => {
const mesaj = obtineTextDeTrimis("");
if (!mesaj) {
mesaj_confirmare_export.textContent = "Nu există sarcini active de copiat.";
return;
}
navigator.clipboard.writeText(mesaj).then(() => {
mesaj_confirmare_export.textContent = "📋 Lista a fost copiată! O poți lipi (Paste) oriunde.";
});
});
// =====================================================================================
//         Butonul de Dată: Deschide calendarul / Închide și Resetează la Azi
// =====================================================================================
btn_zi.addEventListener("click", () => {
const esteDeschis = calendar_container.classList.contains("afisat");
if (esteDeschis) {
calendar_container.classList.remove("afisat", "calendar-compact");
todo_container.classList.remove("calendar-deschis");
btn_zi.classList.remove("deschis", "are-selectie");
const anterior = document.querySelector('.selectat');
if (anterior) {
anterior.classList.remove('selectat');
}
ziSelectata = ziuaDeAzi;
text_zi_buton.textContent = ziuaDeAzi + " " + numeLunaCapitalizat;
afiseazaSarciniPentruZi(ziuaDeAzi);
mesaj_confirmare_export.textContent = "";
} else {
calendar_container.classList.add("afisat");
calendar_container.classList.remove("calendar-compact");
todo_container.classList.add("calendar-deschis");
btn_zi.classList.add("deschis");
}
});
// =====================================================================================
//         Adăugare Sarcină Nouă (închide tastatura + micșorează calendarul pe ziua aleasă)
// =====================================================================================
function adaugaSarcina() {
const text = task_input.value.trim();
if (text !== "") {
if (!toateSarcinile[ziSelectata]) {
toateSarcinile[ziSelectata] = [];
}
toateSarcinile[ziSelectata].push({
text: text,
completat: false
});
salveazaInLocalStorage();
afiseazaSarciniPentruZi(ziSelectata);
task_input.value = "";
task_input.blur();
// Micșorează calendarul imediat după adăugare și centrează pe data portocalie
actualizeazaStareCompactaCalendar(ziSelectata);
}
}
btn_add.addEventListener("click", adaugaSarcina);
task_input.addEventListener("keypress", (event) => {
if (event.key === "Enter") {
adaugaSarcina();
}
});
// =====================================================================================
//         Generare Calendar + Micșorare condiționată de existența sarcinilor
// =====================================================================================
const numeLunaAn = acum.toLocaleString('ro-RO', { month: 'long', year: 'numeric' });
document.getElementById('luna-an').textContent = numeLunaAn.charAt(0).toUpperCase() + numeLunaAn.slice(1);
const zileContainer = document.getElementById('zile-calendar');
const zileSaptamana = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'];
zileSaptamana.forEach(zi => {
const el = document.createElement('div');
el.classList.add('antet-zi-saptamana');
el.style.fontWeight = 'bold';
el.style.fontSize = '13px';
el.textContent = zi;
zileContainer.appendChild(el);
});
let primaZi = new Date(an, luna, 1).getDay();
primaZi = primaZi === 0 ? 6 : primaZi - 1;
const totalZile = new Date(an, luna + 1, 0).getDate();
for (let i = 0; i < primaZi; i++) {
const gol = document.createElement('div');
gol.classList.add('celula-goala');
zileContainer.appendChild(gol);
}
for (let zi = 1; zi <= totalZile; zi++) {
const el = document.createElement('div');
el.textContent = zi;
el.classList.add('zi-calendar');
el.dataset.zi = zi;
if (zi === ziuaDeAzi) {
el.classList.add('zi-curenta');
}
el.addEventListener('click', (e) => {
e.stopPropagation();
const anterior = document.querySelector('.selectat');
if (anterior) {
anterior.classList.remove('selectat');
}
el.classList.add('selectat');
btn_zi.classList.add("are-selectie");
ziSelectata = zi;
text_zi_buton.textContent = zi + " " + numeLunaCapitalizat;
afiseazaSarciniPentruZi(zi);
mesaj_confirmare_export.textContent = "";
actualizeazaStareCompactaCalendar(zi);
});
zileContainer.appendChild(el);
}
// Permite extinderea la loc a calendarului când se apasă pe titlul lunii în modul compact
document.getElementById('luna-an').addEventListener('click', () => {
if (calendar_container.classList.contains('calendar-compact')) {
calendar_container.classList.remove('calendar-compact');
}
});
// =====================================================================================
//         Cei 3 indicatori de progres pe calendar (1 linie / 2 linii / 3 linii)
// =====================================================================================
function actualizeazaIndicatoriCalendar() {
document.querySelectorAll('.zi-calendar').forEach(el => {
const zi = el.dataset.zi;
const sarciniZi = toateSarcinile[zi] || [];
el.classList.remove('are-sarcini', 'progres-partial', 'toate-rezolvate');
if (sarciniZi.length > 0) {
const numarRezolvate = sarciniZi.filter(s => s.completat).length;
if (numarRezolvate === 0) {
el.classList.add('are-sarcini');
} else if (numarRezolvate < sarciniZi.length) {
el.classList.add('progres-partial');
} else {
el.classList.add('toate-rezolvate');
}
}
});
}
// Inițializare la deschiderea paginii
afiseazaSarciniPentruZi(ziuaDeAzi);
actualizeazaIndicatoriCalendar();
randeazaContacte();
randeazaMesajeTrimise();