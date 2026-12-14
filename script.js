// =====================================================================================
//         CONFIGURARE SUPABASE
// =====================================================================================
const SUPABASE_URL = "https://uytyjmkuccnqpaqqhinu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5dHlqbWt1Y2NucXBhcXFoaW51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDM4OTAsImV4cCI6MjExMjc3OTg5MH0.sH06crbTKLMPFx3bNcK0Z5ANFL4Xar8L_pd6G_EC3xE";

let supabaseClient = null;
if (window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// =====================================================================================
//         Referințe Elemente DOM
// =====================================================================================
const todo_container = document.querySelector(".todo_container");
const task_input = document.querySelector(".task_input");
const btn_add = document.querySelector(".btn_add");
const task_list = document.querySelector(".task_list");
const completed_list = document.querySelector(".completed_list");

const btn_zi = document.getElementById("btn-zi");
const text_zi_buton = document.querySelector(".text-zi");
const calendar_container = document.getElementById("calendar-container");

const nume_utilizator_afisat = document.getElementById("nume-utilizator-afisat");
const btn_schimba_utilizator = document.getElementById("btn-schimba-utilizator");
const btn_clopotel = document.getElementById("btn-clopotel");
const badge_clopotel = document.getElementById("badge-clopotel");

const zona_sarcini_primite = document.getElementById("zona-sarcini-primite");
const contor_primite = document.getElementById("contor-primite");
const lista_sarcini_primite = document.getElementById("lista-sarcini-primite");
const btn_preia_toate_primite = document.getElementById("btn-preia-toate-primite");

const btn_deschide_sfaturi = document.getElementById("btn-deschide-sfaturi");
const btn_inchide_sfaturi = document.getElementById("btn-inchide-sfaturi");
const modal_sfaturi = document.getElementById("modal-sfaturi");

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
//         Identificare Utilizator Curent + Clopoțel Notificări
// =====================================================================================
let utilizatorCurent = localStorage.getItem("utilizator_curent") || "";

function seteazaUtilizator(fortat) {
  if (!utilizatorCurent || fortat) {
    const numeNou = prompt("Cum te numești? (Ex: Mariana, Ioana, Maria, Angela)\nAșa vei primi sarcinile trimise către tine:", utilizatorCurent);
    if (numeNou && numeNou.trim() !== "") {
      utilizatorCurent = numeNou.trim();
      localStorage.setItem("utilizator_curent", utilizatorCurent);
    }
  }
  if (nume_utilizator_afisat) {
    nume_utilizator_afisat.textContent = utilizatorCurent || "Nesetat";
  }
}

function redaSunetClopotel() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (e) {}
}

if (btn_schimba_utilizator) {
  btn_schimba_utilizator.addEventListener("click", () => {
    seteazaUtilizator(true);
    verificaSarciniPrimite();
    aboneazaLaRealtime();
  });
}

if (btn_clopotel) {
  btn_clopotel.addEventListener("click", () => {
    if (pachetePrimiteCurente.length === 0) {
      mesaj_confirmare_export.textContent = "🔔 Nu ai sarcini noi primite momentan.";
      setTimeout(() => { mesaj_confirmare_export.textContent = ""; }, 3000);
      return;
    }
    const esteVizibil = zona_sarcini_primite.style.display === "block";
    zona_sarcini_primite.style.display = esteVizibil ? "none" : "block";
    if (!esteVizibil) {
      zona_sarcini_primite.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

// =====================================================================================
//         Modal Sfaturi Organizare
// =====================================================================================
if (btn_deschide_sfaturi) {
  btn_deschide_sfaturi.addEventListener("click", () => {
    modal_sfaturi.classList.add("deschis");
  });
}

if (btn_inchide_sfaturi) {
  btn_inchide_sfaturi.addEventListener("click", () => {
    modal_sfaturi.classList.remove("deschis");
  });
}

if (modal_sfaturi) {
  modal_sfaturi.addEventListener("click", (event) => {
    if (event.target === modal_sfaturi) {
      modal_sfaturi.classList.remove("deschis");
    }
  });
}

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
  const elZi = document.querySelector('.zi-calendar[data-zi="' + zi + '"]');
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
//         Logica de Export + Trimitere & Primire în timp real prin Supabase
// =====================================================================================
function obtineSarciniSelectate() {
const sarciniZi = (toateSarcinile[ziSelectata] || []).filter(s => !s.completat);
if (sarciniZi.length === 0) return [];
const bifate = Array.from(document.querySelectorAll(".checkbox-export:checked"))
.map(cb => cb.dataset.textSarcina);
return bifate.length > 0 ? bifate : sarciniZi.map(s => s.text);
}
function obtineTextDeTrimis(numeDestinatar) {
const listaFinala = obtineSarciniSelectate();
if (listaFinala.length === 0) return null;
const salut = numeDestinatar ? "Bună " + numeDestinatar + "! " : "Bună! ";
const antet = salut + "Uite lista pentru " + ziSelectata + " " + numeLunaCapitalizat + ":\n";
const elemente = listaFinala.map(item => "• " + item).join("\n");
return antet + elemente;
}
async function trimiteListaCatre(numePrietena) {
const listaFinala = obtineSarciniSelectate();
const mesaj = obtineTextDeTrimis(numePrietena);
if (!mesaj || listaFinala.length === 0) {
mesaj_confirmare_export.textContent = "Nu există sarcini active în această zi pentru a fi trimise.";
return;
}
mesaj_confirmare_export.textContent = "⏳ Se trimite către " + numePrietena + "...";
let eroareCloud = null;
if (supabaseClient) {
const { error } = await supabaseClient
.from("sarcini_trimise")
.insert([
{
expeditor: utilizatorCurent || "O prietenă",
destinatar: numePrietena,
data_lista: ziSelectata + " " + numeLunaCapitalizat,
zi_numar: ziSelectata,
sarcini: listaFinala,
citit: false
}
]);
eroareCloud = error;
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
if (eroareCloud || !supabaseClient) {
console.error("Eroare Supabase:", eroareCloud);
mesaj_confirmare_export.textContent = "⚠️ Salvat local, dar nu s-a putut trimite online.";
} else {
mesaj_confirmare_export.textContent = "✅ Trimis direct în aplicația lui " + numePrietena + "!";
}
}
// =====================================================================================
//         Verificare și preluare sarcini primite din Supabase
// =====================================================================================
let pachetePrimiteCurente = [];
async function verificaSarciniPrimite() {
if (!utilizatorCurent || !supabaseClient) {
if (zona_sarcini_primite) zona_sarcini_primite.style.display = "none";
return;
}
const { data, error } = await supabaseClient
.from("sarcini_trimise")
.select("*")
.ilike("destinatar", utilizatorCurent)
.eq("citit", false)
.order("created_at", { ascending: false });
if (error) {
console.error("Eroare citire sarcini primite:", error);
return;
}
pachetePrimiteCurente = data || [];
randeazaSarciniPrimite();
}
function randeazaSarciniPrimite() {
const numar = pachetePrimiteCurente.length;
if (numar === 0) {
if (zona_sarcini_primite) zona_sarcini_primite.style.display = "none";
if (badge_clopotel) badge_clopotel.style.display = "none";
if (btn_clopotel) btn_clopotel.classList.remove("are-notificari");
return;
}
if (badge_clopotel) {
badge_clopotel.textContent = numar;
badge_clopotel.style.display = "flex";
}
if (btn_clopotel) {
btn_clopotel.classList.remove("are-notificari");
void btn_clopotel.offsetWidth;
btn_clopotel.classList.add("are-notificari");
}
zona_sarcini_primite.style.display = "block";
contor_primite.textContent = numar;
lista_sarcini_primite.innerHTML = "";
pachetePrimiteCurente.forEach(pachet => {
const li = document.createElement("li");
li.classList.add("card-primit");
const meta = document.createElement("div");
meta.classList.add("card-primit-meta");
meta.textContent = "De la " + pachet.expeditor + " • Pentru " + pachet.data_lista;
const ul = document.createElement("ul");
ul.classList.add("card-primit-lista");
(pachet.sarcini || []).forEach(textSarcina => {
const item = document.createElement("li");
item.textContent = textSarcina;
ul.appendChild(item);
});
const actiuni = document.createElement("div");
actiuni.classList.add("card-primit-actiuni");
const btnAccepta = document.createElement("button");
btnAccepta.type = "button";
btnAccepta.classList.add("btn-gata");
btnAccepta.textContent = "✓ Adaugă în lista mea";
btnAccepta.addEventListener("click", () => preiaPachetPrimit(pachet));
const btnIgnora = document.createElement("button");
btnIgnora.type = "button";
btnIgnora.classList.add("btn-sterge");
btnIgnora.textContent = "Respinge";
btnIgnora.addEventListener("click", () => marcheazaPachetCitit(pachet.id));
actiuni.appendChild(btnAccepta);
actiuni.appendChild(btnIgnora);
li.appendChild(meta);
li.appendChild(ul);
li.appendChild(actiuni);
lista_sarcini_primite.appendChild(li);
});
}
async function preiaPachetPrimit(pachet) {
const ziDestinatie = pachet.zi_numar || ziSelectata;
if (!toateSarcinile[ziDestinatie]) {
toateSarcinile[ziDestinatie] = [];
}
(pachet.sarcini || []).forEach(textSarcina => {
toateSarcinile[ziDestinatie].push({
text: textSarcina + " (de la " + pachet.expeditor + ")",
completat: false
});
});
salveazaInLocalStorage();
afiseazaSarciniPentruZi(ziSelectata);
await marcheazaPachetCitit(pachet.id);
}
async function marcheazaPachetCitit(idPachet) {
if (supabaseClient) {
await supabaseClient
.from("sarcini_trimise")
.update({ citit: true })
.eq("id", idPachet);
}
pachetePrimiteCurente = pachetePrimiteCurente.filter(p => p.id !== idPachet);
randeazaSarciniPrimite();
}
if (btn_preia_toate_primite) {
btn_preia_toate_primite.addEventListener("click", async () => {
for (const pachet of [...pachetePrimiteCurente]) {
await preiaPachetPrimit(pachet);
}
});
}
let canalRealtime = null;
function aboneazaLaRealtime() {
if (!supabaseClient) return;
if (canalRealtime) {
supabaseClient.removeChannel(canalRealtime);
}
if (!utilizatorCurent) return;
canalRealtime = supabaseClient
.channel("canal-sarcini-primite")
.on(
"postgres_changes",
{ event: "INSERT", schema: "public", table: "sarcini_trimise" },
(payload) => {
if (
payload.new &&
payload.new.destinatar &&
payload.new.destinatar.toLowerCase() === utilizatorCurent.toLowerCase()
) {
redaSunetClopotel();
verificaSarciniPrimite();
}
}
)
.subscribe();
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
//         Adăugare Sarcină Nouă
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
// =====================================================================================
//         Inițializare la deschiderea paginii
// =====================================================================================
seteazaUtilizator(false);
afiseazaSarciniPentruZi(ziuaDeAzi);
actualizeazaIndicatoriCalendar();
randeazaContacte();
randeazaMesajeTrimise();
verificaSarciniPrimite();
aboneazaLaRealtime();