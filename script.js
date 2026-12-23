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
  startLocal: "2027-06-18T18:00:00",
  endLocal: "2027-06-18T23:00:00",
  timeZone: "Africa/Tunis",
  utcOffset: "+01:00",
  icsFilename: "Jawher and Farah Mariage.ics"
});

function parseWeddingDate(local) {
  const date = new Date(`${local}${WEDDING.utcOffset}`);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Date de mariage invalide.");
  }
  return date;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function toBasicLocal(local) {
  return local.replace(/[-:]/g, "");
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

function plural(count, singular, pluralLabel) {
  return `${count} ${count === 1 ? singular : pluralLabel}`;
}

function countdownSentence(days, hours, minutes) {
  if (days + hours + minutes <= 0) {
    return "Ce jour tant attendu est arrivé.";
  }
  return `Il reste ${plural(days, "jour", "jours")}, ${plural(hours, "heure", "heures")} et ${plural(minutes, "minute", "minutes")} avant le mariage.`;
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

function initCountdown() {
  const root = document.getElementById("countdown");
  const arrived = document.getElementById("arrived");
  const summary = document.getElementById("countdown-text");
  if (!root) return;

  const units = {
    days: root.querySelector('[data-unit="days"]'),
    hours: root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]')
  };

  let timer = 0;
  let lastKey = "";

  const finish = (sentence) => {
    window.clearInterval(timer);
    root.hidden = true;
    if (arrived) {
      arrived.hidden = false;
    }
    if (summary) summary.textContent = sentence;
  };

  const tick = () => {
    let start;
    try {
      start = parseWeddingDate(WEDDING.startLocal);
    } catch (error) {
      return;
    }

    let diff = start.getTime() - Date.now();
    if (diff <= 0) {
      finish("Ce jour tant attendu est arrivé.");
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (units.days) units.days.textContent = String(days);
    if (units.hours) units.hours.textContent = pad(hours);
    if (units.minutes) units.minutes.textContent = pad(minutes);
    if (units.seconds) units.seconds.textContent = pad(seconds);

    const key = `${days}-${hours}-${minutes}`;
    if (summary && key !== lastKey) {
      lastKey = key;
      summary.textContent = countdownSentence(days, hours, minutes);
    }
  };

  tick();
  timer = window.setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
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
  const label = musicToggle.querySelector(".music-toggle__label");
  if (label) label.textContent = muted ? "Unmute" : "Mute";
  musicToggle.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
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
initCountdown();
initReveal();

const personalWelcome = document.getElementById("personal-welcome");
const envelopeWelcome = document.getElementById("envelope-welcome");
if (personalWelcome) {
  const params = new URLSearchParams(window.location.search);
  const guestNameInput = (params.get("to") || "").trim().slice(0, 40);
  const guestName = guestNameInput
    ? guestNameInput.charAt(0).toLocaleUpperCase() + guestNameInput.slice(1)
    : "";
  if (guestName) {
    personalWelcome.replaceChildren(document.createTextNode("Hey "));
    const heroName = document.createElement("span");
    heroName.className = "welcome-name";
    const heroFirst = document.createElement("span");
    heroFirst.className = "welcome-name__first";
    heroFirst.textContent = guestName.charAt(0);
    heroName.append(heroFirst, document.createTextNode(`${guestName.slice(1)}!`));
    personalWelcome.appendChild(heroName);
    personalWelcome.dataset.guestName = guestName;
    personalWelcome.hidden = true;
    personalWelcome.classList.remove("is-revealed");
    if (envelopeWelcome) {
      envelopeWelcome.replaceChildren(document.createTextNode("Dear "));
      const envelopeName = document.createElement("span");
      envelopeName.className = "welcome-name";
      const envelopeFirst = document.createElement("span");
      envelopeFirst.className = "welcome-name__first";
      envelopeFirst.textContent = guestName.charAt(0);
      envelopeName.append(envelopeFirst, document.createTextNode(guestName.slice(1)));
      envelopeWelcome.appendChild(envelopeName);
      envelopeWelcome.hidden = false;
    }
  } else {
    personalWelcome.hidden = true;
    if (envelopeWelcome) {
      envelopeWelcome.hidden = true;
    }
  }
}

function setupReveal(buttonId, noteId) {
  const button = document.getElementById(buttonId);
  const note = document.getElementById(noteId);
  if (!button || !note) return;

  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    note.hidden = isOpen;
  });
}

setupReveal("quote-reaction", "quote-note");
setupReveal("footer-signature", "footer-note");

const gardenButterfly = document.getElementById("garden-butterfly");
const gardenButterflyNote = document.getElementById("garden-butterfly-note");
if (gardenButterfly && gardenButterflyNote) {
  gardenButterfly.addEventListener("click", () => {
    const isOpen = gardenButterfly.getAttribute("aria-expanded") === "true";
    gardenButterfly.setAttribute("aria-expanded", String(!isOpen));
    gardenButterflyNote.hidden = isOpen;
  });
}

document.querySelectorAll(".vow-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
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
  });
});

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
