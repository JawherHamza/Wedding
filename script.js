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
  icsFilename: "Mariage-Jawher-et-Farah.ics"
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

function icsEscape(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\n|\r/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toBasicLocal(local) {
  return local.replace(/[-:]/g, "");
}

function toUtcStamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function buildIcs() {
  const offset = WEDDING.utcOffset.replace(":", "");
  const uid = `mariage-jawher-farah-${toBasicLocal(WEDDING.startLocal)}@invitation`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jawher et Farah//Invitation de mariage//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    `TZID:${WEDDING.timeZone}`,
    `X-LIC-LOCATION:${WEDDING.timeZone}`,
    "BEGIN:STANDARD",
    `TZOFFSETFROM:${offset}`,
    `TZOFFSETTO:${offset}`,
    "TZNAME:CET",
    "DTSTART:19700101T000000",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART;TZID=${WEDDING.timeZone}:${toBasicLocal(WEDDING.startLocal)}`,
    `DTEND;TZID=${WEDDING.timeZone}:${toBasicLocal(WEDDING.endLocal)}`,
    `SUMMARY:${icsEscape(WEDDING.title)}`,
    `LOCATION:${icsEscape(WEDDING.venue)}`,
    `DESCRIPTION:${icsEscape(WEDDING.description)}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:0",
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  return `${lines.join("\r\n")}\r\n`;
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

function downloadIcs(filename, content) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (ios) {
    window.location.assign(url);
    return;
  }

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

function initCalendar() {
  const saveLink = document.querySelector("[data-calendar]");
  if (saveLink) {
    saveLink.addEventListener("click", (event) => {
      try {
        const ics = buildIcs();
        event.preventDefault();
        downloadIcs(WEDDING.icsFilename, ics);
      } catch (error) {
        /* Le lien statique mariage.ics reste disponible. */
      }
    });
  }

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
