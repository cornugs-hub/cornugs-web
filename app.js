// Contador del reto 2026 y la calabaza: cae al cargar, sigue el cursor con los ojos,
// parpadea sola y salta cuando la tocas.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Día del reto, según la hora de Ciudad de México ----
  const YEAR = 2026;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Mexico_City",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, Number(p.value)])
  );
  const streak = document.getElementById("streak");
  const dayEl = document.getElementById("day");
  const fill = document.getElementById("fill");
  const bar = document.getElementById("bar");
  const note = document.getElementById("note");

  let target = 0;
  if (parts.year !== YEAR) {
    // Antes o después de 2026 el contador no tiene sentido: se oculta hasta que se actualice.
    streak.hidden = true;
  } else {
    target = Math.round((Date.UTC(YEAR, parts.month - 1, parts.day) - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
    const left = 365 - target;
    note.textContent =
      left > 1 ? `Faltan ${left} días.` : left === 1 ? "Falta 1 día." : "Último día del reto.";
    bar.setAttribute("aria-valuenow", String(target));
  }

  const setDay = (n) => {
    dayEl.textContent = String(n);
    fill.style.setProperty("--progress", `${(n / 365) * 100}%`);
  };

  // ---- La calabaza ----
  const pumpkin = document.getElementById("pumpkin");
  const svg = pumpkin.querySelector(".eyes");
  const pupils = [...svg.querySelectorAll(".pupil")];

  const restart = (cls) => {
    pumpkin.classList.remove(cls);
    void pumpkin.offsetWidth; // reinicia la animación CSS
    pumpkin.classList.add(cls);
  };

  const blink = () => restart("blink");

  // Mueve las pupilas hacia un punto de la pantalla (coordenadas del cliente).
  const lookAt = (clientX, clientY) => {
    const box = svg.getBoundingClientRect();
    if (!box.width) return;
    const scale = 902 / box.width;
    const px = (clientX - box.left) * scale;
    const py = (clientY - box.top) * scale;
    for (const p of pupils) {
      const cx = Number(p.dataset.x);
      const cy = Number(p.dataset.y);
      const reach = Number(p.dataset.reach);
      const dx = px - cx;
      const dy = py - cy;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 400) * reach;
      p.setAttribute("transform", `translate(${((dx / d) * k).toFixed(1)} ${((dy / d) * k).toFixed(1)})`);
    }
  };

  const lookCenter = () => pupils.forEach((p) => p.removeAttribute("transform"));

  if (reduce) {
    setDay(target);
    return;
  }

  // Entrada: la calabaza cae; cuando aterriza, el contador corre hasta hoy.
  setDay(0);
  pumpkin.classList.add("enter");
  setTimeout(() => {
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDay(Math.round(eased * target));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 500);
  pumpkin.addEventListener("animationend", (e) => {
    if (e.animationName === "drop") pumpkin.classList.remove("enter");
    if (e.animationName === "hop") pumpkin.classList.remove("hop");
    if (e.animationName === "blink") pumpkin.classList.remove("blink");
  });

  // Ojos que siguen el cursor (o el dedo).
  let pending = null;
  const onMove = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = null;
      lookAt(pt.clientX, pt.clientY);
    });
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", lookCenter);

  // Parpadeo a ratos, como alguien despierto.
  const scheduleBlink = () => {
    setTimeout(() => {
      blink();
      if (Math.random() < 0.25) setTimeout(blink, 260); // a veces doble
      scheduleBlink();
    }, 2400 + Math.random() * 3600);
  };
  setTimeout(scheduleBlink, 1400);

  // Tocarla: salta y parpadea.
  pumpkin.addEventListener("click", () => {
    restart("hop");
    setTimeout(blink, 120);
  });
})();
