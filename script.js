/* =========================================================
   INVITATION — modifier uniquement ce bloc.
   Heure de Tunis (Africa/Tunis, UTC+1, sans heure d'été).
   startLocal règle le compte à rebours, le fichier .ics
   et le lien Google Agenda.
   ========================================================= */
const WEDDING = Object.freeze({
  title: "Mariage de Jawher & Farah",
  description: "Célébration du mariage de Jawher & Farah.",
  venue: "Dar Bouraou Carthage – Espace Secret Garden",
  mapsQuery: "Dar Bouraou Carthage Espace Secret Garden Tunisia",
  startLocal: "2027-06-18T17:30:00",
  endLocal: "2027-06-18T20:30:00",
  timeZone: "Africa/Tunis",
  utcOffset: "+01:00",
  icsFilename: "Jawher and Farah Mariage.ics"
});

const requestedInitialLanguage = new URLSearchParams(window.location.search).get("lang");
let currentLanguage = ["en", "fr"].includes(requestedInitialLanguage) ? requestedInitialLanguage : "en";

function parseWeddingDate(local) {
  const date = new Date(`${local}${WEDDING.utcOffset}`);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Date de mariage invalide.");
  }
  return date;
}

function toUtcStamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function googleCalendarUrl() {
  const start = toUtcStamp(parseWeddingDate(WEDDING.startLocal));
  const end = toUtcStamp(parseWeddingDate(WEDDING.endLocal));
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: WEDDING.title,
    details: WEDDING.description,
    location: WEDDING.venue,
    ctz: WEDDING.timeZone
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}&dates=${start}/${end}`;
}

function mapsUrl() {
  const query = encodeURIComponent(WEDDING.mapsQuery).replace(/%20/g, "+");
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

function initCalendar() {
  const googleLink = document.querySelector("[data-google-calendar]");
  if (googleLink) {
    googleLink.href = googleCalendarUrl();
    googleLink.target = "_blank";
    googleLink.rel = "noopener noreferrer";
  }

  const venueLink = document.querySelector("[data-maps]");
  if (venueLink) {
    venueLink.href = mapsUrl();
    venueLink.target = "_blank";
    venueLink.rel = "noopener noreferrer";
  }
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

  items.forEach((item) => observer.observe(item));
}
// 1. Wax-seal envelope reveal
const envelope = document.getElementById("envelope");
const weddingMusic = document.getElementById("wedding-music");
const musicToggle = document.getElementById("music-toggle");

function updateMusicButton() {
  if (!weddingMusic || !musicToggle) return;
  const muted = weddingMusic.muted;
  let copy = null;
  try {
    copy = translations[currentLanguage];
  } catch (error) {
    copy = null;
  }
  musicToggle.setAttribute("aria-label", muted ? (copy?.unmute || "Unmute") : (copy?.mute || "Mute"));
  musicToggle.setAttribute("aria-pressed", String(muted));
}

if (envelope) {
  let isOpen = false;
  const openEnvelope = () => {
    if (isOpen) return;
    isOpen = true;
    envelope.classList.add("is-open");
    document.body.style.overflow = "";

    if (weddingMusic) {
      weddingMusic.play().catch(() => {
        // Browsers can still block playback; the control retries on the next gesture.
      });
    }
    if (musicToggle) {
      musicToggle.hidden = false;
      updateMusicButton();
    }
    if (personalWelcome && personalWelcome.dataset.guestName) {
      window.setTimeout(() => {
        personalWelcome.hidden = false;
        requestAnimationFrame(() => personalWelcome.classList.add("is-revealed"));
      }, 180);
    }

    setTimeout(() => envelope.remove(), 1000);
  };

  document.body.style.overflow = "hidden";
  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });
}

if (weddingMusic && musicToggle) {
  musicToggle.addEventListener("click", () => {
    weddingMusic.muted = !weddingMusic.muted;
    if (weddingMusic.paused) {
      weddingMusic.play().catch(() => {});
    }
    updateMusicButton();
  });
  updateMusicButton();
}

// 2. Self-drawing SVG arch on scroll
const venueSection = document.querySelector(".venue");
if (venueSection && "IntersectionObserver" in window) {
  const archObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-drawn");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );
  archObserver.observe(venueSection);
} else if (venueSection) {
  venueSection.classList.add("is-drawn");
}
initCalendar();
initReveal();

const translations = {
  en: {
    open: "Tap to open", mute: "Mute", unmute: "Unmute",
    kickerPeople: "two people", kickerDate: "one date", kickerPlace: "one place", kickerPromise: "one promise",
    invite: "have the pleasure of inviting you to celebrate their marriage",
    friday: "Friday", june: "June", time: "17:30 · Tunis time", addCalendar: "Add to calendar",
    sectionDate: "The date", sectionPlace: "The place", sectionPromise: "The promise",
    venueCta: "Discover the place and the route",
    notesEyebrow: "Good to know", notesTitle: "No royal decree here.", notesIntro: "Tap these—because invitations love to make rules.",
    dressCode: "Dress code", dressAnswer: "There isn’t one. Wear whatever you feel like.",
    colorsRule: "Approved colors", colorsAnswer: "All of them. Yes, even the one you were warned about.",
    danceRule: "Dance moves", danceAnswer: "No choreography. Just bring questionable rhythm and commit to it.",
    kidsRule: "Kids",
    closeMeta: "June 18, 2027 · Carthage, Tunisia", hey: "Hey", dear: "Dear"
  },
  fr: {
    open: "Touchez pour ouvrir", mute: "Couper", unmute: "Rétablir",
    kickerPeople: "deux personnes", kickerDate: "une date", kickerPlace: "un lieu", kickerPromise: "une promesse",
    invite: "ont le plaisir de vous inviter à célébrer leur mariage",
    friday: "Vendredi", june: "Juin", time: "17:30 · Heure de Tunis", addCalendar: "Ajouter au calendrier",
    sectionDate: "La date", sectionPlace: "Le lieu", sectionPromise: "La promesse",
    venueCta: "Découvrir le lieu et l’itinéraire",
    notesEyebrow: "Bon à savoir", notesTitle: "Aucun décret royal.", notesIntro: "Touchez—les invitations aiment bien imposer des règles.",
    dressCode: "Code vestimentaire", dressAnswer: "Il n’y en a pas. Portez ce qui vous plaît.",
    colorsRule: "Couleurs autorisées", colorsAnswer: "Toutes. Oui, même celle qu’on vous avait déconseillée.",
    danceRule: "Danse", danceAnswer: "Pas de chorégraphie. Apportez juste un rythme douteux et assumez.",
    kidsRule: "Enfants",
    closeMeta: "18 juin 2027 · Carthage, Tunisie", hey: "Salut", dear: "Cher/Chère"
  },
};

const personalWelcome = document.getElementById("personal-welcome");
const envelopeWelcome = document.getElementById("envelope-welcome");

function makeWelcomeName(name) {
  const wrapper = document.createElement("span");
  wrapper.className = "welcome-name";
  const first = document.createElement("span");
  first.className = "welcome-name__first";
  first.textContent = name.charAt(0);
  wrapper.append(first, document.createTextNode(name.slice(1)));
  return wrapper;
}

function updatePersonalWelcome() {
  if (!personalWelcome) return;
  const params = new URLSearchParams(window.location.search);
  const guestNameInput = (params.get("to") || "").trim().slice(0, 40);
  const guestName = guestNameInput
    ? guestNameInput.charAt(0).toLocaleUpperCase(currentLanguage) + guestNameInput.slice(1)
    : "";
  const copy = translations[currentLanguage];
  personalWelcome.classList.remove("is-revealed");
  personalWelcome.hidden = !guestName;
  personalWelcome.dataset.guestName = guestName || "";
  personalWelcome.replaceChildren();
  if (guestName) {
    personalWelcome.append(document.createTextNode(`${copy.hey} `), makeWelcomeName(guestName), document.createTextNode("!"));
  }

  if (envelopeWelcome) {
    envelopeWelcome.hidden = !guestName;
    envelopeWelcome.replaceChildren();
    if (guestName) {
      envelopeWelcome.append(document.createTextNode(`${copy.dear} `), makeWelcomeName(guestName));
    }
  }
}

function applyLanguage(language) {
  currentLanguage = ["en", "fr"].includes(language) ? language : "en";
  const copy = translations[currentLanguage];
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = "ltr";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (copy[key]) element.textContent = copy[key];
  });
  document.querySelectorAll(".language-switcher [data-lang]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.lang === currentLanguage);
  });
  updatePersonalWelcome();
  updateMusicButton();
  setupReveal("quote-reaction", "quote-note");
}

document.querySelectorAll(".language-switcher [data-lang]").forEach((button) => {
  button.addEventListener("click", () => {
    const url = new URL(window.location.href);
    url.searchParams.set("lang", button.dataset.lang);
    window.history.replaceState({}, "", url);
    applyLanguage(button.dataset.lang);
  });
});

const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
applyLanguage(requestedLanguage || "en");

function setupReveal(buttonId, noteId) {
  const button = document.getElementById(buttonId);
  const note = document.getElementById(noteId);
  if (!button || !note || button.dataset.bound === "true") return;
  button.dataset.bound = "true";

  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    note.hidden = isOpen;
  });
}

setupReveal("quote-reaction", "quote-note");
setupReveal("footer-signature", "footer-note");

document.querySelectorAll(".guest-rule button").forEach((button) => {
  const answer = document.getElementById(button.getAttribute("aria-controls"));
  if (!answer) return;
  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    answer.hidden = isOpen;
  });
});

const gardenButterfly = document.getElementById("garden-butterfly");
const gardenButterflyNote = document.getElementById("garden-butterfly-note");
if (gardenButterfly && gardenButterflyNote) {
  gardenButterfly.addEventListener("click", () => {
    const isOpen = gardenButterfly.getAttribute("aria-expanded") === "true";
    gardenButterfly.setAttribute("aria-expanded", String(!isOpen));
    gardenButterflyNote.hidden = isOpen;
  });
}

function handleVowTrigger(event) {
    const trigger = event.currentTarget;
    trigger.classList.remove("is-active");
    void trigger.offsetWidth;
    trigger.classList.add("is-active");
    window.setTimeout(() => trigger.classList.remove("is-active"), 1100);

    if (trigger.classList.contains("vow-dark")) {
      const flash = document.getElementById("dark-flash");
      if (flash) {
        flash.classList.remove("is-active");
        void flash.offsetWidth;
        flash.classList.add("is-active");
        window.setTimeout(() => flash.classList.remove("is-active"), 220);
      }
    }

    if (trigger.classList.contains("vow-walk")) {
      const original = trigger.textContent;
      const shuffled = original === "walk" ? "wlak" : original;
      trigger.textContent = shuffled;
      window.setTimeout(() => {
        trigger.textContent = original;
      }, 550);
    }
}

function bindVowTriggers() {
  document.querySelectorAll(".vow-trigger").forEach((trigger) => {
    if (trigger.dataset.bound === "true") return;
    trigger.dataset.bound = "true";
    trigger.addEventListener("click", handleVowTrigger);
  });
}
bindVowTriggers();

const today = new Date();
if (today.getFullYear() === 2027 && today.getMonth() === 5 && today.getDate() === 18) {
  const closeMeta = document.querySelector(".close__meta");
  if (closeMeta) closeMeta.textContent = "Today is the day.";

  const confetti = document.getElementById("wedding-confetti");
  if (confetti) {
    for (let i = 0; i < 45; i += 1) {
      const piece = document.createElement("i");
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.animationDelay = `${Math.random() * 1.2}s`;
      piece.style.transform = `rotate(${Math.random() * 180}deg)`;
      confetti.appendChild(piece);
    }
  }
}
