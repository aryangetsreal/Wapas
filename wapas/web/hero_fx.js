export function initRecoveryScene(getScenes) {
  const panel = document.getElementById("recoveryScene");
  const steps = document.getElementById("sceneSteps");
  const day = document.getElementById("sceneDay");
  const amount = document.getElementById("sceneAmount");
  const caption = document.getElementById("sceneCaption");
  let scenes = [];
  let selected = 0;
  let signature;

  function paint() {
    const scene = scenes[selected];
    if (!scene) return;
    panel.dataset.state = scene.kind === "loose" ? "policy" : scene.lost ? "capped" : "today";
    panel.style.setProperty("--estimate-share", String(scene.share));
    day.textContent = scene.day;
    amount.hidden = !scene.text;
    amount.textContent = scene.text;
    caption.textContent = scene.caption;
    Array.from(steps.querySelectorAll("button")).forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === selected));
    });
  }

  function refresh() {
    const updated = getScenes();
    const nextSignature = JSON.stringify(updated);
    if (nextSignature === signature) return;
    signature = nextSignature;
    const previous = scenes[selected]?.kind;
    const lost = scenes[selected]?.lost;
    scenes = updated;
    const match = scenes.findIndex((scene) => scene.kind === previous && scene.lost === lost);
    selected = Math.max(0, match);
    panel.hidden = scenes.length === 0;
    steps.replaceChildren(...scenes.map((scene, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = scene.step;
      button.addEventListener("click", () => {
        if (selected === index) return;
        selected = index;
        paint();
      });
      item.append(button);
      return item;
    }));
    paint();
  }

  initPaperTrail();
  document.addEventListener("wapas:scenes", refresh);
  refresh();
}

function initPaperTrail() {
  const figure = document.getElementById("heroArt");
  const press = figure.querySelector(".receipt-press");
  initRupeeField(press);
  const button = document.getElementById("inspectReceipt");
  const detail = document.getElementById("receiptDetail");
  figure.dataset.field = "reference";

  function inspect(open) {
    detail.hidden = !open;
    button.querySelector(".inspect-open").hidden = open;
    button.querySelector(".inspect-close").hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    figure.classList.toggle("is-inspecting", open);
  }

  detail.addEventListener("click", (event) => {
    const control = event.target.closest("[data-field]");
    if (!control) return;
    figure.dataset.field = control.dataset.field;
    for (const item of detail.querySelectorAll("[data-field]")) {
      item.setAttribute("aria-pressed", String(item === control));
    }
    for (const note of detail.querySelectorAll("[data-note]")) {
      note.hidden = note.dataset.note !== control.dataset.field;
    }
  });
  button.addEventListener("click", () => inspect(detail.hidden));
  press.addEventListener("click", () => {
    inspect(detail.hidden);
    button.focus({ preventScroll: true });
  });
  figure.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !detail.hidden) {
      inspect(false);
      button.focus();
    }
  });

  const canTilt = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  press.addEventListener("pointermove", (event) => {
    if (!canTilt.matches || !detail.hidden) return;
    const box = press.getBoundingClientRect();
    press.style.setProperty("--tilt", ((event.clientX - box.left) / box.width * 10 - 5) + "deg");
    press.style.setProperty("--pitch", (4 - (event.clientY - box.top) / box.height * 8) + "deg");
  });
  press.addEventListener("pointerleave", () => {
    press.style.removeProperty("--pitch");
    press.style.removeProperty("--tilt");
  });
}

function initRupeeField(press) {
  const canvas = document.createElement("canvas");
  canvas.className = "rupee-field";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  press.prepend(canvas);
  const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const spacing = 22, radius = 170, lifetime = 600;
  const marks = [];
  let pointer = null, frame = 0;

  function draw(now) {
    frame = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(canvas).color;
    let fading = false;
    for (const mark of marks) {
      const age = Math.max(0, (now - mark.time) / lifetime);
      const wake = mark.power * Math.max(0, 1 - age) ** 2;
      const proximity = pointer ? Math.max(0, 1 - Math.hypot(mark.x - pointer.x, mark.y - pointer.y) / radius) : 0;
      const power = Math.max(wake, proximity ** 2 * (3 - 2 * proximity));
      fading ||= wake > 0;
      ctx.save();
      ctx.translate(mark.x + mark.dx * power, mark.y + mark.dy * power);
      ctx.rotate(mark.angle * power);
      ctx.scale(1 + .18 * power, 1 + .18 * power);
      ctx.globalAlpha = .15 + .47 * power;
      ctx.fillText("₹", 0, 0);
      ctx.restore();
    }
    if (fading) frame = requestAnimationFrame(draw);
  }

  function track(event) {
    if (!motion.matches || event.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    const point = { x: event.clientX - box.left, y: event.clientY - box.top };
    const start = pointer || point;
    const vx = point.x - start.x, vy = point.y - start.y;
    const now = performance.now();
    for (const mark of marks) {
      const along = Math.max(0, Math.min(1, ((mark.x - start.x) * vx + (mark.y - start.y) * vy) / (vx * vx + vy * vy || 1)));
      const dx = mark.x - start.x - along * vx, dy = mark.y - start.y - along * vy;
      const distance = Math.hypot(dx, dy);
      if (distance >= radius) continue;
      const falloff = 1 - distance / radius;
      const power = falloff ** 2 * (3 - 2 * falloff);
      if (power < mark.power * Math.max(0, 1 - (now - mark.time) / lifetime) ** 2) continue;
      const offset = 6 / Math.max(8, distance);
      Object.assign(mark, { time: now, power, dx: dx * offset, dy: dy * offset,
        angle: Math.max(-.436, Math.min(.436, Math.atan2(-dx, dy))) });
    }
    pointer = point;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    const scale = Math.min(2, Math.ceil(devicePixelRatio));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    ctx.font = "bold 12px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    marks.length = 0;
    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        marks.push({ x, y, power: 0, time: 0, dx: 0, dy: 0, angle: 0 });
      }
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }).observe(press);
  press.addEventListener("pointermove", track);
  function leave() {
    if (!pointer) return;
    const now = performance.now();
    for (const mark of marks) {
      const distance = Math.hypot(mark.x - pointer.x, mark.y - pointer.y);
      if (distance >= radius) continue;
      const falloff = 1 - distance / radius;
      mark.power = falloff ** 2 * (3 - 2 * falloff);
      mark.time = now;
    }
    pointer = null;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  press.addEventListener("pointerleave", leave);
  press.addEventListener("pointercancel", leave);
  window.addEventListener("blur", leave);
  motion.addEventListener("change", () => {
    pointer = null;
    for (const mark of marks) mark.power = 0;
    if (!frame) frame = requestAnimationFrame(draw);
  });
  document.getElementById("themeToggle").addEventListener("click", () => {
    if (!frame) frame = requestAnimationFrame(draw);
  });
}
