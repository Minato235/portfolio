(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme: Light → Dark → Auto (saved in localStorage) ---------- */
  const toggle = document.querySelector(".theme-toggle");
  const toggleLabel = toggle.querySelector(".theme-toggle__label");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const MODES = ["light", "dark", "auto"];
  const NAMES = { light: "Light", dark: "Dark", auto: "Auto" };

  const applyMode = (mode) => {
    const theme = mode === "auto" ? (systemDark.matches ? "dark" : "light") : mode;
    root.dataset.theme = theme;
    root.dataset.themeMode = mode;
    toggleLabel.textContent = NAMES[mode];
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    toggle.setAttribute("aria-label", `Theme: ${NAMES[mode]}. Switch to ${NAMES[next]}.`);
    themeMeta.setAttribute("content", theme === "dark" ? "#151515" : "#f9f9f9");
  };

  let mode = root.dataset.themeMode || "auto";
  applyMode(mode);

  toggle.addEventListener("click", () => {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    applyMode(mode);
    try { localStorage.setItem("theme", mode); } catch (e) {}
    showToast(mode === "auto" ? "Theme: Auto (follows your system)" : `Theme: ${NAMES[mode]}`);
  });

  // In Auto, follow the OS when it switches (e.g. at sunset)
  systemDark.addEventListener("change", () => { if (mode === "auto") applyMode("auto"); });

  /* ---------- Toast ---------- */
  const toast = document.querySelector(".toast");
  let toastTimer;
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  };

  /* ---------- Copy email ---------- */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    if (!ok) throw new Error("Copy failed");
  };

  const launchPlane = (btn) => {
    if (reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const plane = document.createElement("span");
    plane.className = "plane";
    plane.setAttribute("aria-hidden", "true");
    plane.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 11.5 21.5 3l-6 18-4.2-7.3L2 11.5Zm9.3 2.2 2.6 4.6L18.2 6 11.3 13.7Z"/></svg>';
    plane.style.left = `${r.left + r.width / 2 - 14}px`;
    plane.style.top = `${r.top - 6}px`;
    document.body.appendChild(plane);
    plane.addEventListener("animationend", () => plane.remove());
  };

  document.querySelectorAll(".copy-email").forEach((btn) => {
    const label = btn.querySelector(".btn__label");
    const original = label && label.textContent;
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email;
      try {
        await copyText(email);
        showToast(`Copied ${email}`);
        launchPlane(btn);
        if (label) {
          label.textContent = "Copied!";
          setTimeout(() => (label.textContent = original), 2000);
        }
      } catch {
        showToast(`Couldn't copy. Email me at ${email}`);
      }
    });
  });

  /* ---------- Hero shape + header logo cycle together ---------- */
  const shapes = [...document.querySelectorAll(".hero__graphic .shape")];
  const logo = document.querySelector(".logo");
  const rotator = document.querySelector(".logo__rotator");
  const roles = [...document.querySelectorAll(".logo__role")];

  // Size the rotator to the current word so the line stays centered
  const fitRotator = (role) => { rotator.style.width = role.scrollWidth + "px"; };
  const setDot = (shape) => logo.style.setProperty("--dot", `var(--${shape.dataset.color})`);

  if (roles.length) fitRotator(roles[0]);
  if (shapes.length) setDot(shapes[0]);

  if (!reduceMotion) {
    let s = 0, r = 0;
    setInterval(() => {
      if (document.hidden) return;
      if (shapes.length > 1) {
        shapes[s].classList.remove("is-active");
        s = (s + 1) % shapes.length;
        shapes[s].classList.add("is-active");
        setDot(shapes[s]);
      }
      if (roles.length > 1) {
        const prev = roles[r];
        r = (r + 1) % roles.length;
        const next = roles[r];
        prev.classList.remove("is-active");
        prev.classList.add("is-leaving");
        // Reset the leaving word below the line once it's out of view
        setTimeout(() => prev.classList.remove("is-leaving"), 600);
        next.classList.add("is-active");
        fitRotator(next);
      }
    }, 2600);
  }

  // Fonts change word widths once loaded
  if (document.fonts) document.fonts.ready.then(() => fitRotator(roles.find((x) => x.classList.contains("is-active")) || roles[0]));

  /* ---------- Active pill follows the section in view ---------- */
  const pillBar = document.querySelector(".pills");
  const pills = [...document.querySelectorAll(".pill")];
  const byId = new Map(pills.map((p) => [p.getAttribute("href").slice(1), p]));

  const setActive = (pill) => {
    pills.forEach((p) => p.classList.toggle("is-active", p === pill));
    if (!pill) return;
    // Scroll only the pill bar sideways (never the page) so the active pill is visible on small screens
    const left = pill.offsetLeft - (pillBar.clientWidth - pill.offsetWidth) / 2;
    pillBar.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? "auto" : "smooth" });
  };

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(byId.get(entry.target.id) || null);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    // The hero has no pill: when it's in view, nothing is highlighted
    ["top", ...byId.keys()].forEach((id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ---------- Barça badge: blaugrana confetti ---------- */
  const barca = document.querySelector(".barca");
  if (barca) {
    const COLORS = ["#004d98", "#a50044", "#edbb00"];
    barca.addEventListener("click", () => {
      showToast("Visca el Barça! 🔵🔴");
      if (reduceMotion) return;
      const r = barca.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (let i = 0; i < 36; i++) {
        const bit = document.createElement("span");
        bit.className = "confetti";
        bit.setAttribute("aria-hidden", "true");
        const angle = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * 140;
        bit.style.left = `${cx}px`;
        bit.style.top = `${cy}px`;
        bit.style.background = COLORS[i % COLORS.length];
        bit.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        bit.style.setProperty("--dy", `${Math.sin(angle) * dist + 80}px`);
        bit.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
        bit.style.animationDelay = `${Math.random() * 80}ms`;
        document.body.appendChild(bit);
        bit.addEventListener("animationend", () => bit.remove());
      }
    });
  }

  /* ---------- Notebook creature: press its nose ---------- */
  const nose = document.querySelector(".creature__nose");
  let audio;
  if (nose) {
    nose.addEventListener("click", () => {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const t = audio.currentTime;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(1500, t + 0.08);
        osc.frequency.exponentialRampToValueAtTime(700, t + 0.18);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      } catch (e) {}
      nose.classList.remove("is-booped");
      void nose.offsetWidth; // restart the animation on repeated presses
      nose.classList.add("is-booped");
      setTimeout(() => nose.classList.remove("is-booped"), 800);
    });
  }

  /* ---------- Letters: open a reading page ---------- */
  document.querySelectorAll("[data-dialog]").forEach((btn) => {
    const dialog = document.getElementById(btn.dataset.dialog);
    if (!dialog || typeof dialog.showModal !== "function") return;
    btn.addEventListener("click", () => dialog.showModal());
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    // Click outside the paper closes it (Esc already works natively)
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dialog.close();
    });
    dialog.addEventListener("close", () => btn.focus());
  });

  /* ---------- Anime & film quotes ---------- */
  const watchQuotes = {
    "Naruto": { quote: "Just give up on trying to make me give up!", attribution: "Naruto Uzumaki" },
    "Attack on Titan": { quote: "My soldiers, fight!", attribution: "Erwin Smith" },
    "Vinland Saga": { quote: "I have no enemies.", attribution: "Thorfinn" },
    "Monster": { quote: "The only thing everyone is equal in is death.", attribution: "Johan Liebert" },
    "Death Note": { quote: "I am justice!", attribution: "Light Yagami" },
    "Solo Leveling": { quote: "Arise.", attribution: "Sung Jinwoo" },
    "One-Punch Man": { quote: "Human beings are strong because we have the ability to change ourselves.", attribution: "Saitama" },
    "Mob Psycho 100": { quote: "When things go south, it’s okay to run away!", attribution: "Reigen Arataka" },
    "Haikyu!!": { quote: "Talent is something you make bloom.", attribution: "Toru Oikawa" },
    "Aoashi": { quote: "Learning to see the whole pitch.", plain: true },
    "Hajime no Ippo": { quote: "Finding out what strength really means.", plain: true },
    "Rising Impact": { quote: "A small-town kid with a very big swing.", plain: true },
    "5 Centimeters per Second": { quote: "The speed at which the sakura blossom petals fall…", attribution: "Akari Shinohara" },
    "Your Name": { quote: "I feel like I’m always searching for someone, or something." },
    "Suzume": { quote: "The future’s not that scary.", attribution: "Suzume Iwato" },
    "A Silent Voice": { quote: "I want you to help me live.", attribution: "Shoya Ishida" },
    "Grave of the Fireflies": { quote: "Why do fireflies have to die so soon?", attribution: "Setsuko" }
  };

  const watchItems = [...document.querySelectorAll("[data-watch-key]")];
  watchItems.forEach((item) => {
    const entry = watchQuotes[item.dataset.watchKey];
    if (!entry) return;

    const quote = document.createElement("span");
    quote.className = "watch__quote";
    quote.setAttribute("role", "tooltip");
    quote.innerHTML = `<span class="watch__quote-text">${entry.plain ? entry.quote : `“${entry.quote}”`}</span>${entry.attribution ? `<span class="watch__quote-attribution">— ${entry.attribution}</span>` : ""}`;
    item.appendChild(quote);

    item.setAttribute("aria-describedby", `watch-quote-${item.dataset.watchKey.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`);
    quote.id = item.getAttribute("aria-describedby");

    const positionQuote = () => {
      const itemRect = item.getBoundingClientRect();
      const quoteWidth = Math.min(280, window.innerWidth - 32);
      let left = itemRect.left + (itemRect.width - quoteWidth) / 2;
      left = Math.max(16, Math.min(left, window.innerWidth - quoteWidth - 16));
      const quoteHeight = quote.offsetHeight || 80;
      let top = itemRect.top - quoteHeight - 10;
      if (top < 16) top = itemRect.bottom + 10;
      top = Math.min(top, window.innerHeight - quoteHeight - 16);
      quote.style.left = `${left}px`;
      quote.style.top = `${top}px`;
      quote.style.width = `${quoteWidth}px`;
    };

    item.addEventListener("pointerenter", positionQuote);
    item.addEventListener("focus", positionQuote);
    item.addEventListener("pointerdown", positionQuote);

    item.addEventListener("click", (event) => {
      event.stopPropagation();
      document.querySelectorAll("[data-watch-key].is-quote-open").forEach((open) => {
        if (open !== item) open.classList.remove("is-quote-open");
      });
      item.classList.toggle("is-quote-open");
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (event.target.closest("[data-watch-key]")) return;
    document.querySelectorAll("[data-watch-key].is-quote-open").forEach((item) => item.classList.remove("is-quote-open"));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll("[data-watch-key].is-quote-open").forEach((item) => item.classList.remove("is-quote-open"));
  });

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll(".about, .now__item, .row, .beyond p, .letters__head, .letters__grid li, .notebook, .watch__card, .ticket, .never, .contact__big, .contact__actions");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  }
})();
