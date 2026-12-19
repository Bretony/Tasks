// =====================================================================================
//         CONFIGURARE SUPABASE
// =====================================================================================
const SUPABASE_URL = "https://uytyjmkuccnqpaqqhinu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5dHlqbWt1Y2NucXBhcXFoaW51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDM4OTAsImV4cCI6MjExMjc3OTg5MH0.sH06crbTKLMPFx3bNcK0Z5ANFL4Xar8L_pd6G_EC3xE";

let supabaseClient = null;
let incarcareSupabasePromisiune = null;

function incarcaLibrariaSupabase() {
  if (supabaseClient) return Promise.resolve(supabaseClient);
  if (incarcareSupabasePromisiune) return incarcareSupabasePromisiune;

  incarcareSupabasePromisiune = new Promise((resolve) => {
    if (window.supabase && typeof window.supabase.createClient === "function") {
      supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      resolve(supabaseClient);
      return;
    }

    const script = document.createElement("script");
    // ---> AICI ESTE LINIA RESPECTIVĂ:
    script.src = "https://" + "cdn.jsdelivr.net" + "/npm/@supabase/supabase-js@2";
    script.async = true;
    script.onload = () => {
      if (window.supabase && typeof window.supabase.createClient === "function") {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      }
      resolve(supabaseClient);
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });

  return incarcareSupabasePromisiune;
}

// Pornim încărcarea în fundal imediat ce se deschide pagina
incarcaLibrariaSupabase();

// =====================================================================================
//         Helper: Cerere Supabase cu limită de timp (15 secunde)
// =====================================================================================
function cuTimeout(promisiune, ms = 4000) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Serverul nu a răspuns în 4 secunde")), ms)
  );
  return Promise.race([promisiune, timeout]);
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

const zona_actiuni_grup = document.getElementById("actiuni-grup-selectate");
const contor_selectate = document.getElementById("contor-selectate");
const btn_gata_selectate = document.getElementById("btn-gata-selectate");
const btn_sterge_selectate = document.getElementById("btn-sterge-selectate");

// =====================================================================================
//         Identificare Utilizator Curent + Clopoțel Notificări
// =====================================================================================
let utilizatorCurent = localStorage.getItem("utilizator_curent") || "";
let pachetePrimiteCurente = [];

function seteazaUtilizator(fortat) {
  if (!utilizatorCurent || fortat) {
    const numeNou = prompt(
      "Cum te numești? (Ex: Mariana, Ioana, Maria, Angela)\nAșa vei primi sarcinile trimise către tine:",
      utilizatorCurent
    );
    if (numeNou && numeNou.trim() !== "") {
      utilizatorCurent = numeNou.trim();
      localStorage.setItem("utilizator_curent", utilizatorCurent);
    }
  }
  if (nume_utilizator_afisat) {
    nume_utilizator_afisat.textContent = utilizatorCurent || "Nesetat";
  }
}

let audioCtxGlobal = null;

function deblocheazaAudio() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxGlobal) {
      audioCtxGlobal = new AudioCtx();
    }
    if (audioCtxGlobal.state === "suspended") {
      audioCtxGlobal.resume();
    }
  } catch (e) {}
}

// Deblocăm sunetul imediat ce utilizatorul atinge orice pe telefon
document.addEventListener("touchstart", deblocheazaAudio, { once: true });
document.addEventListener("click", deblocheazaAudio, { once: true });

function redaSunetClopotel() {
  try {
    deblocheazaAudio();
    if (!audioCtxGlobal) return;

    const acumTimp = audioCtxGlobal.currentTime;

    // Prima notă (Ding)
    const osc1 = audioCtxGlobal.createOscillator();
    const gain1 = audioCtxGlobal.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(987.77, acumTimp); // Si5
    gain1.gain.setValueAtTime(0.25, acumTimp);
    gain1.gain.exponentialRampToValueAtTime(0.001, acumTimp + 0.35);
    osc1.connect(gain1);
    gain1.connect(audioCtxGlobal.destination);
    osc1.start(acumTimp);
    osc1.stop(acumTimp + 0.35);

    // A doua notă (Dong - mai înaltă)
    const osc2 = audioCtxGlobal.createOscillator();
    const gain2 = audioCtxGlobal.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1318.51, acumTimp + 0.16); // Mi6
    gain2.gain.setValueAtTime(0.25, acumTimp + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.001, acumTimp + 0.6);
    osc2.connect(gain2);
    gain2.connect(audioCtxGlobal.destination);
    osc2.start(acumTimp + 0.16);
    osc2.stop(acumTimp + 0.6);

    // Adăugăm și o scurtă vibrație pe telefon (dacă e suportată)
    if (navigator.vibrate) {
      navigator.vibrate([150, 80, 150]);
    }
  } catch (e) {}
}


if (btn_schimba_utilizator) {
  btn_schimba_utilizator.addEventListener("click", () => {
    seteazaUtilizator(true);
    verificaSarciniPrimite();
    aboneazaLaRealtime();
  });
}

// =====================================================================================
//   Notificări Push în fundal (când aplicația este închisă)
// =====================================================================================
const VAPID_PUBLIC_KEY = "PUNE_AICI_CHEIA_PUBLICA_VAPID"; // De la Pasul 5

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function asiguraAbonamentPush() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
  if (!utilizatorCurent || VAPID_PUBLIC_KEY === "PUNE_AICI_CHEIA_PUBLICA_VAPID") return;

  try {
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
    if (Notification.permission !== "granted") return;

    const reg = await navigator.serviceWorker.ready;
    let subscription = await reg.pushManager.getSubscription();

    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
    }

    const client = await incarcaLibrariaSupabase();
    if (client && subscription) {
      await client.from("push_subscriptions").delete().ilike("utilizator", utilizatorCurent);
      await client.from("push_subscriptions").insert([
        {
          utilizator: utilizatorCurent,
          subscription: subscription.toJSON()
        }
      ]);
    }
  } catch (err) {
    console.warn("Notificări fundal:", err.message);
  }
}

if (btn_clopotel) {
  btn_clopotel.addEventListener("click", async () => {
    redaSunetClopotel();

    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        alert("1. Browserul nu suportă Push. Deschide în Google Chrome!");
        return;
      }
      if (!utilizatorCurent) {
        alert("2. Setează mai întâi numele tău la 'Utilizator'!");
        return;
      }

      const permisiune = await Notification.requestPermission();
      if (permisiune !== "granted") {
        alert("3. Permisiunea este: " + permisiune + ". Verifică setările site-ului din bara de sus (lacătul).");
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      let subscription = await reg.pushManager.getSubscription();

      if (!subscription) {
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
      }

      const client = await incarcaLibrariaSupabase();
      if (client && subscription) {
        await client.from("push_subscriptions").delete().ilike("utilizator", utilizatorCurent);
        const { error } = await client.from("push_subscriptions").insert([
          {
            utilizator: utilizatorCurent,
            subscription: subscription.toJSON()
          }
        ]);
        if (error) {
          alert("4. Eroare Supabase: " + error.message);
        } else {
          alert("✅ SUCCES! Telefonul lui " + utilizatorCurent + " a fost salvat pentru notificări!");
        }
      }
    } catch (err) {
      alert("Eroare tehnică: " + err.message);
    }

    if (pachetePrimiteCurente.length > 0) {
      const esteVizibil = zona_sarcini_primite.style.display === "block";
      zona_sarcini_primite.style.display = esteVizibil ? "none" : "block";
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

const numeLunaScurt = acum.toLocaleString("ro-RO", { month: "long" });
const numeLunaCapitalizat = numeLunaScurt.charAt(0).toUpperCase() + numeLunaScurt.slice(1);

const cheieLunaCurenta = an + "-" + luna;
const lunaSalvata = localStorage.getItem("luna_activa");

if (lunaSalvata !== cheieLunaCurenta) {
  localStorage.removeItem("sarcini_lunare");
  localStorage.setItem("luna_activa", cheieLunaCurenta);
}

let toateSarcinile = JSON.parse(localStorage.getItem("sarcini_lunare")) || {};

let ziSelectata = ziuaDeAzi;
if (text_zi_buton) {
  text_zi_buton.textContent = ziSelectata + " " + numeLunaCapitalizat;
}

// =====================================================================================
//         Salvare și Afișare Sarcini în Pagină (Partea esențială)
// =====================================================================================
// =====================================================================================
//         Salvare și Afișare Sarcini în Pagină (Partea esențială)
// =====================================================================================
function salveazaInLocalStorage() {
  localStorage.setItem("sarcini_lunare", JSON.stringify(toateSarcinile));
  actualizeazaIndicatoriCalendar();
}

function actualizeazaBaraSelectate() {
  if (!zona_actiuni_grup) return;
  const bifate = document.querySelectorAll(".checkbox-export:checked");
  if (bifate.length > 0) {
    zona_actiuni_grup.style.display = "flex";
    if (contor_selectate) {
      contor_selectate.textContent =
        bifate.length === 1 ? "1 selectată" : bifate.length + " selectate";
    }
  } else {
    zona_actiuni_grup.style.display = "none";
  }
}

if (btn_gata_selectate) {
  btn_gata_selectate.addEventListener("click", () => {
    const bifate = document.querySelectorAll(".checkbox-export:checked");
    bifate.forEach(cb => {
      const idx = Number(cb.dataset.indexSarcina);
      if (toateSarcinile[ziSelectata] && toateSarcinile[ziSelectata][idx]) {
        toateSarcinile[ziSelectata][idx].completat = true;
      }
    });
    salveazaInLocalStorage();
    afiseazaSarciniPentruZi(ziSelectata);
    actualizeazaStareCompactaCalendar(ziSelectata);
  });
}

if (btn_sterge_selectate) {
  btn_sterge_selectate.addEventListener("click", () => {
    const bifate = Array.from(document.querySelectorAll(".checkbox-export:checked"));
    const indecși = bifate
      .map(cb => Number(cb.dataset.indexSarcina))
      .sort((a, b) => b - a);

    indecși.forEach(idx => {
      if (toateSarcinile[ziSelectata]) {
        toateSarcinile[ziSelectata].splice(idx, 1);
      }
    });

    salveazaInLocalStorage();
    afiseazaSarciniPentruZi(ziSelectata);
    actualizeazaStareCompactaCalendar(ziSelectata);
  });
}

function afiseazaSarciniPentruZi(zi) {
  if (!task_list || !completed_list) return;
  task_list.innerHTML = "";
  completed_list.innerHTML = "";

  const sarciniZi = toateSarcinile[zi] || [];

  sarciniZi.forEach((sarcina, index) => {
    const li = document.createElement("li");

    const stanga = document.createElement("div");
    stanga.classList.add("sarcina-stanga");

    if (!sarcina.completat) {
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.classList.add("checkbox-export");
      cb.dataset.textSarcina = sarcina.text;
      cb.dataset.indexSarcina = index;
      cb.addEventListener("change", actualizeazaBaraSelectate);
      stanga.appendChild(cb);
    }

    const spanText = document.createElement("span");
    spanText.textContent = sarcina.text;
    stanga.appendChild(spanText);

    const actiuni = document.createElement("div");
    actiuni.classList.add("actiuni-sarcina");

    if (!sarcina.completat) {
      const btnGata = document.createElement("button");
      btnGata.type = "button";
      btnGata.classList.add("btn-gata");
      btnGata.textContent = "✓ Gata";
      btnGata.addEventListener("click", () => {
        toateSarcinile[zi][index].completat = true;
        salveazaInLocalStorage();
        afiseazaSarciniPentruZi(zi);
      });
      actiuni.appendChild(btnGata);
    } else {
      const btnRefa = document.createElement("button");
      btnRefa.type = "button";
      btnRefa.classList.add("btn-refa");
      btnRefa.textContent = "↺ Refă";
      btnRefa.addEventListener("click", () => {
        toateSarcinile[zi][index].completat = false;
        salveazaInLocalStorage();
        afiseazaSarciniPentruZi(zi);
      });
      actiuni.appendChild(btnRefa);
    }

    const btnSterge = document.createElement("button");
    btnSterge.type = "button";
    btnSterge.classList.add("btn-sterge");
    btnSterge.textContent = "Șterge";
    btnSterge.addEventListener("click", () => {
      toateSarcinile[zi].splice(index, 1);
      salveazaInLocalStorage();
      afiseazaSarciniPentruZi(zi);
    });
    actiuni.appendChild(btnSterge);

    li.appendChild(stanga);
    li.appendChild(actiuni);

    if (sarcina.completat) {
      completed_list.appendChild(li);
    } else {
      task_list.appendChild(li);
    }
  });

  actualizeazaBaraSelectate();
}

//  =====================================================================================
//         Adaptare vizuală mobil: Input mare la tastare
// =====================================================================================
if (task_input) {
task_input.addEventListener("focus", () => {
task_input.classList.add("input-activ");
});
task_input.addEventListener("blur", () => {
task_input.classList.remove("input-activ");
});
}
// =====================================================================================
//         Funcție pentru micșorare calendar + centrare automată pe ziua portocalie
// =====================================================================================
function centreazaZiuaInBanda(zi) {
  const elZi = document.querySelector('.zi-calendar[data-zi="' + zi + '"]');
  const zileContainer = document.getElementById("zile-calendar");
  if (!elZi || !zileContainer) return;

  // Pornim vizual de la începutul benzii (ziua 1) ca să se vadă dinamica rulajului
  zileContainer.scrollLeft = 0;

  const tintaScroll = Math.max(
    0,
    elZi.offsetLeft - zileContainer.clientWidth / 2 + elZi.clientWidth / 2
  );

  // Animație lină (650ms) ca utilizatorul să vadă alunecarea până la ziua portocalie
  const durata = 650;
  const startTimp = performance.now();

  function pasAnimatie(timpCurent) {
    const progres = Math.min((timpCurent - startTimp) / durata, 1);
    // Încetinire lină la final (easeOutCubic)
    const usurare = 1 - Math.pow(1 - progres, 3);
    zileContainer.scrollLeft = tintaScroll * usurare;

    if (progres < 1) {
      requestAnimationFrame(pasAnimatie);
    }
  }

  requestAnimationFrame(pasAnimatie);
}

function actualizeazaStareCompactaCalendar(zi) {
  const sarciniInZi = toateSarcinile[zi] || [];
  if (sarciniInZi.length > 0 && calendar_container.classList.contains("afisat")) {
    const eraDejaCompact = calendar_container.classList.contains("calendar-compact");
    calendar_container.classList.add("calendar-compact");

    // Așteptăm puțin să se așeze banda pe mobil, apoi rulăm vizibil spre ziua portocalie
    setTimeout(() => {
      centreazaZiuaInBanda(zi);
    }, eraDejaCompact ? 50 : 220);
  } else {
    calendar_container.classList.remove("calendar-compact");
  }
}

// =====================================================================================
//         Gestionare Contacte (Maria, Ioana, Angela + contacte noi)
// =====================================================================================
let contactePrietene =
JSON.parse(localStorage.getItem("contacte_prietene")) || ["Maria", "Ioana", "Angela"];
let istoricMesaje =
JSON.parse(localStorage.getItem("mesaje_interne_trimise")) || [];
function randeazaContacte() {
if (!lista_butoane_prietene) return;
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
if (btn_toggle_contact) {
btn_toggle_contact.addEventListener("click", () => {
const esteAscuns = zona_contact_nou.style.display === "none";
zona_contact_nou.style.display = esteAscuns ? "flex" : "none";
lista_butoane_prietene.classList.toggle("mod-editare", esteAscuns);
btn_toggle_contact.textContent = esteAscuns ? "✓ Gata editarea" : "+ / Editează";
if (esteAscuns) {
input_nume_contact.focus();
}
});
}
if (btn_salveaza_contact) {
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
}
// =====================================================================================
//         Logica de Export + Trimitere & Primire în timp real prin Supabase
// =====================================================================================
function obtineSarciniSelectate() {
const sarciniZi = (toateSarcinile[ziSelectata] || []).filter(s => !s.completat);
if (sarciniZi.length === 0) return [];
const bifate = Array.from(document.querySelectorAll(".checkbox-export:checked")).map(
cb => cb.dataset.textSarcina
);
return bifate.length > 0 ? bifate : sarciniZi.map(s => s.text);
}
function obtineTextDeTrimis(numeDestinatar) {
const listaFinala = obtineSarciniSelectate();
if (listaFinala.length === 0) return null;
const salut = numeDestinatar ? "Bună " + numeDestinatar + "! " : "Bună! ";
const antet =
salut + "Uite lista pentru " + ziSelectata + " " + numeLunaCapitalizat + ":\n";
const elemente = listaFinala.map(item => "• " + item).join("\n");
return antet + elemente;
}
let trimitereInCurs = false;

async function trimiteListaCatre(numePrietena) {
  if (trimitereInCurs) return;

  const listaFinala = obtineSarciniSelectate();
  const mesaj = obtineTextDeTrimis(numePrietena);
  if (!mesaj || listaFinala.length === 0) {
    mesaj_confirmare_export.textContent = "Nu există sarcini active în această zi pentru a fi trimise.";
    return;
  }

  trimitereInCurs = true;
  mesaj_confirmare_export.textContent = "⏳ Se trimite către " + numePrietena + "...";

  try {
    let eroareCloud = null;
    const client = await incarcaLibrariaSupabase();

    if (client) {
      const { error } = await cuTimeout(
        client.from("sarcini_trimise").insert([
          {
            expeditor: utilizatorCurent || "O prietenă",
            destinatar: numePrietena,
            data_lista: ziSelectata + " " + numeLunaCapitalizat,
            zi_numar: ziSelectata,
            sarcini: listaFinala,
            citit: false
          }
        ]),
        8000
      );
      eroareCloud = error;
    } else {
      eroareCloud = new Error("Nu s-a putut încărca conexiunea Supabase");
    }

    const pachetMesaj = {
      destinatar: numePrietena,
      dataLista: ziSelectata + " " + numeLunaCapitalizat,
      continut: mesaj,
      trimisLa: new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" })
    };

    istoricMesaje.unshift(pachetMesaj);
    localStorage.setItem("mesaje_interne_trimise", JSON.stringify(istoricMesaje));
    randeazaMesajeTrimise();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mesaj).catch(() => {});
    }

    if (eroareCloud) {
      console.error("Detaliu eroare Supabase:", eroareCloud);
      mesaj_confirmare_export.textContent =
        "⚠️ Eroare (" + (eroareCloud.message || "necunoscută") + "). Salvat local!";
    } else {
      mesaj_confirmare_export.textContent =
        "✅ Trimis direct în aplicația lui " + numePrietena + "!";
    }
  } catch (err) {
    console.error("Eroare neașteptată la trimitere:", err);
    mesaj_confirmare_export.textContent =
      "⚠️ Eroare (" + (err.message || "timp expirat") + "). Încearcă din nou!";
  } finally {
    // Indiferent ce se întâmplă, deblocăm butonul și scoatem clepsidra
    trimitereInCurs = false;
  }
}


// =====================================================================================
//         Verificare și preluare sarcini primite din Supabase
// =====================================================================================
let verificareInCurs = false;

async function verificaSarciniPrimite(faraSunet = false) {
  const client = await incarcaLibrariaSupabase();
  if (!utilizatorCurent || !client || verificareInCurs) {
    if (!utilizatorCurent && zona_sarcini_primite) {
      zona_sarcini_primite.style.display = "none";
    }
    return;
  }

  verificareInCurs = true;
  try {
    const { data, error } = await cuTimeout(
      client
        .from("sarcini_trimise")
        .select("*")
        .ilike("destinatar", utilizatorCurent)
        .eq("citit", false)
        .order("created_at", { ascending: false })
    );

    if (!error && data) {
      const numarAnterior = pachetePrimiteCurente.length;
      pachetePrimiteCurente = data;
      randeazaSarciniPrimite();

      // Sună doar dacă au apărut sarcini noi și nu a sunat deja Realtime-ul
      if (!faraSunet && data.length > numarAnterior) {
        redaSunetClopotel();
      }
    }
  } catch (err) {
    console.warn("Verificare întârziată:", err.message);
  } finally {
    verificareInCurs = false;
  }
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
    btnAccepta.addEventListener("click", () => {
      btnAccepta.disabled = true;
      preiaPachetPrimit(pachet);
    });

    const btnSterge = document.createElement("button");
    btnSterge.type = "button";
    btnSterge.classList.add("btn-sterge");
    btnSterge.textContent = "Șterge";
    btnSterge.addEventListener("click", () => {
      btnSterge.disabled = true;
      stergePachetPrimit(pachet.id);
    });

    actiuni.appendChild(btnAccepta);
    actiuni.appendChild(btnSterge);
    li.appendChild(meta);
    li.appendChild(ul);
    li.appendChild(actiuni);
    lista_sarcini_primite.appendChild(li);
  });
}

async function preiaPachetPrimit(pachet) {
  try {
    const ziDestinatie = Number(pachet.zi_numar) || ziSelectata;
    if (!toateSarcinile[ziDestinatie]) {
      toateSarcinile[ziDestinatie] = [];
    }

    (pachet.sarcini || []).forEach(textSarcina => {
      toateSarcinile[ziDestinatie].push({
        text: textSarcina + " (de la " + pachet.expeditor + ")",
        completat: false
      });
    });

    ziSelectata = ziDestinatie;
    if (text_zi_buton) {
      text_zi_buton.textContent = ziSelectata + " " + numeLunaCapitalizat;
    }

    salveazaInLocalStorage();
    afiseazaSarciniPentruZi(ziSelectata);

    await marcheazaPachetCitit(pachet.id);
  } catch (err) {
    console.error("Eroare la preluarea pachetului:", err);
  }
}

async function marcheazaPachetCitit(idPachet) {
  pachetePrimiteCurente = pachetePrimiteCurente.filter(p => p.id !== idPachet);
  randeazaSarciniPrimite();

  const client = await incarcaLibrariaSupabase();
  if (client) {
    try {
      await cuTimeout(
        client
          .from("sarcini_trimise")
          .update({ citit: true })
          .eq("id", idPachet)
      );
    } catch (err) {
      console.warn("Nu s-a putut marca citit imediat:", err.message);
    }
  }
}

async function stergePachetPrimit(idPachet) {
  pachetePrimiteCurente = pachetePrimiteCurente.filter(p => p.id !== idPachet);
  randeazaSarciniPrimite();

  const client = await incarcaLibrariaSupabase();
  if (client) {
    try {
      const { error } = await cuTimeout(
        client
          .from("sarcini_trimise")
          .delete()
          .eq("id", idPachet)
      );
      if (error) {
        console.error("Eroare Supabase la ștergere:", error.message);
      }
    } catch (err) {
      console.warn("Nu s-a putut șterge imediat din cloud:", err.message);
    }
  }
}

if (btn_preia_toate_primite) {
  btn_preia_toate_primite.addEventListener("click", async () => {
    btn_preia_toate_primite.disabled = true;
    try {
      const listaDePreluat = [...pachetePrimiteCurente];
      for (const pachet of listaDePreluat) {
        await preiaPachetPrimit(pachet);
      }
    } finally {
      btn_preia_toate_primite.disabled = false;
    }
  });
}

// =====================================================================================
//         Realtime + Reconectare automată când telefonul iese din stand-by
// =====================================================================================
let canalRealtime = null;

async function aboneazaLaRealtime() {
  const client = await incarcaLibrariaSupabase();
  if (!client) return;

  if (canalRealtime) {
    client.removeChannel(canalRealtime);
    canalRealtime = null;
  }
  if (!utilizatorCurent) return;

  canalRealtime = client
    .channel("canal-sarcini-" + utilizatorCurent.toLowerCase())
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
          verificaSarciniPrimite(true);
        }
      }
    )
    .subscribe();
}


document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible") {
verificaSarciniPrimite();
aboneazaLaRealtime();
}
});
window.addEventListener("online", () => {
verificaSarciniPrimite();
aboneazaLaRealtime();
});
// =====================================================================================
//         Istoric Mesaje Trimise & Copiere Text
// =====================================================================================
function randeazaMesajeTrimise() {
if (!contor_trimise || !lista_mesaje_trimise) return;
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
if (btn_goleste_trimise) {
btn_goleste_trimise.addEventListener("click", () => {
istoricMesaje = [];
localStorage.removeItem("mesaje_interne_trimise");
randeazaMesajeTrimise();
});
}
if (btn_copiaza_lista) {
btn_copiaza_lista.addEventListener("click", () => {
const mesaj = obtineTextDeTrimis("");
if (!mesaj) {
mesaj_confirmare_export.textContent = "Nu există sarcini active de copiat.";
return;
}
navigator.clipboard.writeText(mesaj).then(() => {
mesaj_confirmare_export.textContent =
"📋 Lista a fost copiată! O poți lipi (Paste) oriunde.";
});
});
}
// =====================================================================================
//         Butonul de Dată: Deschide calendarul / Închide și Resetează la Azi
// =====================================================================================
if (btn_zi) {
btn_zi.addEventListener("click", () => {
const esteDeschis = calendar_container.classList.contains("afisat");
if (esteDeschis) {
calendar_container.classList.remove("afisat", "calendar-compact");
todo_container.classList.remove("calendar-deschis");
btn_zi.classList.remove("deschis", "are-selectie");
const anterior = document.querySelector(".selectat");
if (anterior) {
anterior.classList.remove("selectat");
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
}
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
if (btn_add) {
btn_add.addEventListener("click", adaugaSarcina);
}
if (task_input) {
task_input.addEventListener("keypress", event => {
if (event.key === "Enter") {
adaugaSarcina();
}
});
}
// =====================================================================================
//         Generare Calendar + Micșorare condiționată de existența sarcinilor
// =====================================================================================
const numeLunaAn = acum.toLocaleString("ro-RO", { month: "long", year: "numeric" });
const lunaAnEl = document.getElementById("luna-an");
if (lunaAnEl) {
lunaAnEl.textContent = numeLunaAn.charAt(0).toUpperCase() + numeLunaAn.slice(1);
}
const zileContainer = document.getElementById("zile-calendar");
if (zileContainer) {
const zileSaptamana = ["Lun", "Mar", "Mie", "Joi", "Vin", "Sâm", "Dum"];
zileSaptamana.forEach(zi => {
const el = document.createElement("div");
el.classList.add("antet-zi-saptamana");
el.style.fontWeight = "bold";
el.style.fontSize = "13px";
el.textContent = zi;
zileContainer.appendChild(el);
});
let primaZi = new Date(an, luna, 1).getDay();
primaZi = primaZi === 0 ? 6 : primaZi - 1;
const totalZile = new Date(an, luna + 1, 0).getDate();
for (let i = 0; i < primaZi; i++) {
const gol = document.createElement("div");
gol.classList.add("celula-goala");
zileContainer.appendChild(gol);
}
for (let zi = 1; zi <= totalZile; zi++) {
const el = document.createElement("div");
el.textContent = zi;
el.classList.add("zi-calendar");
el.dataset.zi = zi;
if (zi === ziuaDeAzi) {
el.classList.add("zi-curenta");
}
el.addEventListener("click", e => {
e.stopPropagation();
const anterior = document.querySelector(".selectat");
if (anterior) {
anterior.classList.remove("selectat");
}
el.classList.add("selectat");
btn_zi.classList.add("are-selectie");
ziSelectata = zi;
text_zi_buton.textContent = zi + " " + numeLunaCapitalizat;
afiseazaSarciniPentruZi(zi);
mesaj_confirmare_export.textContent = "";
actualizeazaStareCompactaCalendar(zi);
});
zileContainer.appendChild(el);
}
}
if (lunaAnEl) {
lunaAnEl.addEventListener("click", () => {
if (calendar_container.classList.contains("calendar-compact")) {
calendar_container.classList.remove("calendar-compact");
}
});
}
// =====================================================================================
//         Cei 3 indicatori de progres pe calendar (1 linie / 2 linii / 3 linii)
// =====================================================================================
function actualizeazaIndicatoriCalendar() {
document.querySelectorAll(".zi-calendar").forEach(el => {
const zi = el.dataset.zi;
const sarciniZi = toateSarcinile[zi] || [];
el.classList.remove("are-sarcini", "progres-partial", "toate-rezolvate");
if (sarciniZi.length > 0) {
const numarRezolvate = sarciniZi.filter(s => s.completat).length;
if (numarRezolvate === 0) {
el.classList.add("are-sarcini");
} else if (numarRezolvate < sarciniZi.length) {
el.classList.add("progres-partial");
} else {
el.classList.add("toate-rezolvate");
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