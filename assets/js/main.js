/* ==========================================================================
   Téssera – main.js (vanilla JS, no build step)
   ========================================================================== */

/* ------------------------------------------------------------------------
   Reservierungsformular -> Web3Forms (Free-Plan, 250 Anfragen/Monat).
   Jede Anfrage kommt als E-Mail an reservation@tesseraberlin.com,
   Absendername = Name des Gastes, "Antworten" geht direkt an den Gast.
   Access Key ist öffentlich (gehört so), er erlaubt nur das Senden an unsere Adresse.
   ------------------------------------------------------------------------ */
const FORM_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_KEY = "ccf981c0-239b-42e1-b3aa-0e12064232e9";
const RESERVATION_EMAIL = "reservation@tesseraberlin.com";
const MAP_EMBED_URL = "https://www.google.com/maps?q=Tessera+Taverna+KaDeWe+Berlin&output=embed";

(function () {
  "use strict";

  const LANG = document.documentElement.lang === "en" ? "en" : "de";
  const I18N = {
    de: {
      sunday: "Sonntags haben wir geschlossen. Bitte wählen Sie einen anderen Tag.",
      timeRange: "Bitte wählen Sie eine Uhrzeit zwischen 17:00 und 23:30 Uhr.",
      sending: "Wird gesendet …",
      error: "Leider konnte Ihre Anfrage nicht gesendet werden. Bitte versuchen Sie es später erneut oder schreiben Sie uns direkt an ",
      menuOpen: "Menü öffnen",
      menuClose: "Menü schließen",
      mailSubject: "Reservierungsanfrage",
      mailOpened: "Ihr E-Mail-Programm wurde mit Ihrer Anfrage geöffnet – bitte dort auf „Senden“ tippen. Falls sich nichts öffnet, schreiben Sie uns an ",
      labels: { name: "Name", email: "E-Mail", datum: "Datum", uhrzeit: "Uhrzeit", personen: "Personen", telefon: "Telefon", nachricht: "Nachricht" },
    },
    en: {
      sunday: "We are closed on Sundays. Please choose another day.",
      timeRange: "Please choose a time between 5:00 pm and 11:30 pm.",
      sending: "Sending …",
      error: "Sorry, your request could not be sent. Please try again later or email us directly at ",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      mailSubject: "Reservation request",
      mailOpened: "Your email app has opened with your request – please tap “Send” there. If nothing opened, write to us at ",
      labels: { name: "Name", email: "Email", datum: "Date", uhrzeit: "Time", personen: "Guests", telefon: "Phone", nachricht: "Message" },
    },
  }[LANG];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------------- Header: transparent -> solid ---------------- */
  const header = $("[data-header]");
  const hero = $(".hero");
  const photo = $(".about-media");
  const headerItems = header ? $$(".main-nav a, .lang-switch, .nav-toggle", header) : [];
  function updateHeader() {
    if (!header || !hero) return;
    const limit = hero.offsetHeight - header.offsetHeight - 1;
    header.classList.toggle("is-scrolled", window.scrollY > limit);
    // Über dem Über-uns-Foto: Header transparent, Logo liegt auf dem Bild
    let over = false;
    if (photo) {
      const r = photo.getBoundingClientRect();
      const h = header.offsetHeight;
      over = r.top <= 0 && r.bottom >= h;
      if (over) {
        headerItems.forEach((el) => {
          const b = el.getBoundingClientRect();
          const split = b.left < r.right && b.right > r.right;
          el.classList.toggle("is-split", split);
          if (split) el.style.setProperty("--split", (r.right - b.left) + "px");
          el.classList.toggle("on-light", !split && (b.left >= r.right || b.right <= r.left));
        });
      }
    }
    header.classList.toggle("is-over-photo", over);
  }
  if (hero) {
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
    updateHeader();
  }

  /* ---------------- Mobile navigation ---------------- */
  const toggle = $("[data-nav-toggle]");
  const nav = $("#main-nav");
  function setNav(open) {
    if (!toggle || !header) return;
    toggle.setAttribute("aria-expanded", String(open));
    const label = toggle.querySelector(".visually-hidden");
    if (label) label.textContent = open ? I18N.menuClose : I18N.menuOpen;
    header.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      const first = nav && nav.querySelector("a");
      if (first) first.focus();
    }
  }
  if (toggle) {
    toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));
    if (nav) nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setNav(false); toggle.focus(); }
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", (m) => { if (m.matches) setNav(false); });
  }

  /* ---------------- Menu book ---------------- */
  const bookWrap = $("[data-book]");
  if (bookWrap) initBook(bookWrap);

  function initBook(wrap) {
    const stage = $("[data-book-stage]", wrap);
    const prevBtn = $("[data-book-prev]", wrap);
    const nextBtn = $("[data-book-next]", wrap);
    const indicator = $("[data-book-indicator]", wrap.parentElement);
    const template = $("[data-book-pages]", stage).innerHTML;
    const total = $$(".menu-page", stage).length;
    const indTpl = wrap.dataset.ind;
    const ind1Tpl = wrap.dataset.ind1;
    let mode = null;
    let index = 0;
    let pageFlip = null;
    let bookEl = null;

    function desiredMode() {
      // Doppelseite ab 760 px Breite; die Höhe darf scrollen
      if (window.innerWidth < 760) return "list"; // Mobil: normale Liste, kein Blättern
      if (reducedMotion.matches || !window.St || !window.St.PageFlip) return "spread";
      return "flip";
    }

    function step() { return mode === "list" ? total : 2; }

    function normalize(i) {
      const s = step();
      i = Math.max(0, Math.min(total - 1, i));
      return i - (i % s);
    }

    function render() {
      if (mode !== "flip") {
        $$(".menu-page", bookEl).forEach((p, i) => {
          const vis = i >= index && i < index + step();
          p.classList.toggle("is-visible", vis);
          p.setAttribute("aria-hidden", vis ? "false" : "true");
        });
      }
      const a = index + 1;
      const b = Math.min(index + step(), total);
      if (indicator) {
        indicator.textContent = (mode === "list" ? "" : indTpl)
          .replace("{a}", a).replace("{b}", b).replace("{n}", total);
      }
      prevBtn.disabled = index <= 0;
      nextBtn.disabled = index + step() >= total;
    }

    function build() {
      const next = desiredMode();
      if (next === mode) return;
      wrap.dataset.mode = next;
      if (pageFlip) { try { pageFlip.destroy(); } catch (e) { /* ignore */ } pageFlip = null; }
      stage.innerHTML = '<div class="book" data-book-pages>' + template + "</div>";
      bookEl = $("[data-book-pages]", stage);
      mode = next;
      bookEl.dataset.mode = mode;
      index = normalize(index);

      if (mode === "flip") {
        try {
          pageFlip = new window.St.PageFlip(bookEl, {
            width: 600,
            height: 888,
            size: "stretch",
            minWidth: 340,
            maxWidth: 600,
            minHeight: 503,
            maxHeight: 888,
            showCover: false,
            usePortrait: false,
            autoSize: true,
            drawShadow: true,
            maxShadowOpacity: 0.25,
            flippingTime: 800,
            mobileScrollSupport: true,
            startPage: index,
          });
          pageFlip.loadFromHTML($$(".menu-page", bookEl));
          pageFlip.on("flip", (e) => { index = normalize(e.data); render(); });
        } catch (err) {
          console.warn("PageFlip failed, using static spread", err);
          pageFlip = null;
          mode = "spread";
          stage.innerHTML = '<div class="book" data-book-pages data-mode="spread">' + template + "</div>";
          bookEl = $("[data-book-pages]", stage);
        }
      }
      render();
    }

    function go(dir) {
      if (mode === "flip" && pageFlip) {
        if (dir > 0) pageFlip.flipNext(); else pageFlip.flipPrev();
        return;
      }
      const ni = normalize(index + dir * step());
      if (ni === index) return;
      index = ni;
      render();
      if (mode === "list") {
        const top = wrap.getBoundingClientRect().top;
        if (top < 0) wrap.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "auto" : "smooth" });
      }
    }

    prevBtn.addEventListener("click", () => go(-1));
    nextBtn.addEventListener("click", () => go(1));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    });

    let t;
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(build, 150); });
    reducedMotion.addEventListener("change", build);
    // page-flip.browser.js wird mit "defer" vor main.js geladen
    build();
  }

  /* ---------------- Google Maps (Zwei-Klick-Lösung) ---------------- */
  $$("[data-map-load]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const map = btn.closest("[data-map]");
      const iframe = document.createElement("iframe");
      iframe.src = MAP_EMBED_URL;
      iframe.title = btn.dataset.mapTitle || "Google Maps";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.allowFullscreen = true;
      map.innerHTML = "";
      map.appendChild(iframe);
      iframe.focus();
    });
  });

  /* ---------------- Info-Pop-ups (Anfahrt & Kontakt) ---------------- */
  $$("[data-open-dialog]").forEach((btn) => {
    const dlg = document.getElementById(btn.dataset.openDialog);
    if (!dlg) return;
    btn.addEventListener("click", () => {
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      document.body.classList.add("modal-open");
    });
  });
  $$("[data-dialog]").forEach((dlg) => {
    const close = () => { if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open"); };
    $$("[data-dialog-close]", dlg).forEach((b) => b.addEventListener("click", close));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener("close", () => document.body.classList.remove("modal-open"));
  });

  /* ---------------- Reservation modal ---------------- */
  const dialog = $("[data-modal]");
  if (dialog) initModal(dialog);

  function initModal(dlg) {
    const form = $("[data-res-form]", dlg);
    const formView = $("[data-modal-form-view]", dlg);
    const successView = $("[data-modal-success-view]", dlg);
    const errorBox = $("[data-form-error]", dlg);
    const submitBtn = $("[data-submit]", dlg);
    const dateInput = $("[data-date]", dlg);
    const timeInput = $("#f-time", dlg);
    const submitLabel = submitBtn.textContent;
    let opener = null;

    function today() {
      const d = new Date();
      const p = (n) => String(n).padStart(2, "0");
      return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    }

    function open(e) {
      opener = e && e.currentTarget ? e.currentTarget : document.activeElement;
      if (!successView.hidden) resetForm();
      dateInput.min = today();
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      document.body.classList.add("modal-open");
      document.documentElement.style.overflow = "hidden";
      setTimeout(() => { const f = $("#f-name", dlg); if (f) f.focus(); }, 30);
    }

    function close() {
      if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open");
    }

    function resetForm() {
      form.reset();
      form.classList.remove("was-validated");
      errorBox.hidden = true;
      successView.hidden = true;
      formView.hidden = false;
    }

    dlg.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      document.documentElement.style.overflow = "";
      if (!successView.hidden) resetForm();
      if (opener && typeof opener.focus === "function") opener.focus();
    });

    $$("[data-open-reservation]").forEach((b) => b.addEventListener("click", open));
    $$("[data-modal-close]", dlg).forEach((b) => b.addEventListener("click", close));

    // Overlay-Klick schließt (Klick direkt auf <dialog> = Backdrop)
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });

    // Fokus-Falle (zusätzlich zu showModal)
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && typeof dlg.showModal !== "function") { close(); return; }
      if (e.key !== "Tab") return;
      const view = successView.hidden ? formView : successView;
      const items = $$('a[href], button:not([disabled]), input:not([tabindex="-1"]), textarea, [tabindex]:not([tabindex="-1"])', view)
        .filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // Validierung: Sonntag geschlossen, Uhrzeit 17:00–23:30
    function checkDate() {
      dateInput.setCustomValidity("");
      if (!dateInput.value) return;
      const d = new Date(dateInput.value + "T12:00:00");
      if (d.getDay() === 0) dateInput.setCustomValidity(I18N.sunday);
    }
    function checkTime() {
      timeInput.setCustomValidity("");
      const v = timeInput.value;
      if (v && (v < "17:00" || v > "23:30")) timeInput.setCustomValidity(I18N.timeRange);
    }
    dateInput.addEventListener("input", checkDate);
    dateInput.addEventListener("change", checkDate);
    timeInput.addEventListener("input", checkTime);
    timeInput.addEventListener("change", checkTime);

    function mailtoLink() {
      const fd = new FormData(form);
      const lines = ["name", "email", "datum", "uhrzeit", "personen", "telefon", "nachricht"]
        .map((k) => I18N.labels[k] + ": " + (fd.get(k) || "")).join("\n");
      return "mailto:" + RESERVATION_EMAIL + "?subject=" + encodeURIComponent(I18N.mailSubject) + "&body=" + encodeURIComponent(lines);
    }

    function showError(text) {
      errorBox.innerHTML = "";
      errorBox.append(document.createTextNode(text || I18N.error));
      const a = document.createElement("a");
      a.href = mailtoLink();
      a.textContent = RESERVATION_EMAIL;
      errorBox.append(a, document.createTextNode("."));
      errorBox.hidden = false;
    }

    function showSuccess() {
      formView.hidden = true;
      successView.hidden = false;
      const t = $("[data-success-title]", successView);
      if (t) t.focus();
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorBox.hidden = true;
      checkDate();
      checkTime();
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // Honeypot: Bots füllen das versteckte Feld aus -> still "Erfolg" zeigen
      if (form.elements["_gotcha"] && form.elements["_gotcha"].value) { showSuccess(); return; }

      const fd = new FormData(form);
      const v = (k) => String(fd.get(k) || "").trim();
      const m = v("datum").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const datumDe = m ? m[3] + "." + m[2] + "." + m[1] : v("datum");
      const payload = {
        access_key: WEB3FORMS_KEY,
        from_name: v("name"),
        replyto: v("email"),
        subject: v("name") + " · " + datumDe + ", " + v("uhrzeit") + " Uhr · " + v("personen") + " Pers.",
        "Name": v("name"),
        "E-Mail": v("email"),
        "Telefon": v("telefon") || "–",
        "Datum": datumDe,
        "Uhrzeit": v("uhrzeit"),
        "Personen": v("personen"),
        "Sprache": LANG.toUpperCase(),
        "Nachricht": v("nachricht") || "–"
      };

      submitBtn.disabled = true;
      submitBtn.textContent = I18N.sending;
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error("HTTP " + res.status);
        showSuccess();
      } catch (err) {
        console.error(err);
        showError();
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
    });
  }
})();
