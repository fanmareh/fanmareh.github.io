const bangkok = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Bangkok", year: "numeric", month: "numeric", day: "numeric"
});

export function countdownAt(now) {
  const parts = Object.fromEntries(bangkok.formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  const celebrating = parts.month === 1 && parts.day === 1;
  const year = parts.year + Number(!celebrating);
  const midnight = Date.UTC(year, 0, 1) - 7 * 60 * 60 * 1000;
  return { year, celebrating, secondsLeft: Math.max(0, Math.ceil((midnight - now) / 1000)) };
}

if (typeof document !== "undefined") {
  const canvas = document.querySelector("canvas");
  const context = canvas.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const message = document.querySelector(".message");
  const trial = document.querySelector(".trial");
  const trialContent = trial.querySelector(".trial-content");
  const trialTitle = trial.querySelector("h2");
  const trialNumber = trial.querySelector(".trial-number");
  const trialMessage = trial.querySelector(".trial-message");
  const showProgress = trial.querySelector("progress");
  const colors = ["#ffcd8a", "#f386c2", "#a29bff", "#9ee7ff", "#fff0d9"];
  let particles = [];
  let animation = 0;
  let previousFrame = 0;
  let celebratingYear;
  let trialDeadline = null;
  let showStarted = null;
  let lastCue = -1;
  const showLength = 60000;
  const finaleStart = 56500;
  const cueInterval = 850;
  const palettes = [
    ["#ffc36d", "#fff1ba", "#ff826c"],
    ["#7fe5ff", "#b8a5ff", "#6fafff"],
    ["#ff87bd", "#ffc2db", "#fff2f8"],
    ["#99ffcb", "#76e9f0", "#dbffa1"]
  ];
  const yearDigits = [
    ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    ["11111", "00001", "00010", "00100", "01000", "01000", "01000"]
  ];

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    context?.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function draw(now) {
    const step = previousFrame ? Math.min((now - previousFrame) / 16.67, 3) : 1;
    previousFrame = now;
    context.clearRect(0, 0, innerWidth, innerHeight);
    for (const dot of particles) {
      dot.life -= step;
      if (dot.target) {
        const progress = Math.min(1, (dot.duration - dot.life) / 32);
        const spread = 1 - (1 - progress) ** 3;
        const spacing = Math.min(innerWidth * .037, innerHeight * .085, 34);
        dot.x = innerWidth / 2 + dot.target.x * spacing * spread;
        dot.y = innerHeight / 2 + dot.target.y * spacing * spread;
      } else {
        dot.x += dot.vx * step;
        dot.y += dot.vy * step;
        dot.vy += dot.gravity * step;
      }
      context.globalAlpha = Math.max(0, Math.min(1, dot.life / (dot.target ? 33 : dot.duration)));
      context.fillStyle = dot.color;
      context.beginPath();
      context.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    particles = particles.filter(dot => dot.life > 0);
    animation = particles.length ? requestAnimationFrame(draw) : 0;
    if (!animation) previousFrame = 0;
  }

  function fireworks(style, palette) {
    if (!context || motion.matches) return;
    if (style === "year") {
      for (const [digit, rows] of yearDigits.entries()) {
        for (const [row, columns] of rows.entries()) {
          for (const [column, lit] of Array.from(columns).entries()) {
            if (lit !== "1") continue;
            for (let spark = 0; spark < 9; spark++) {
              particles.push({
                target: { x: digit * 6 + column - 11 + (Math.random() - .5) * .82,
                  y: row - 3 + (Math.random() - .5) * .82 },
                size: .8 + Math.random() * 2,
                color: colors[(digit + spark) % colors.length],
                life: 245, duration: 245
              });
            }
          }
        }
      }
      if (!animation) animation = requestAnimationFrame(draw);
      return;
    }
    const heart = style === "heart";
    const fan = style === "fan";
    const locations = heart
      ? [[.24, .24], [.76, .24], [.24, .70], [.76, .70]]
      : fan
        ? [[.1, .9], [.3, .94], [.5, .96], [.7, .94], [.9, .9]]
        : Array.from({ length: 8 }, (_, index) => [(index % 4 + .28 + Math.random() * .44) / 4,
          (Math.floor(index / 4) + .26 + Math.random() * .48) / 2]);
    const heartScale = Math.min(innerWidth, innerHeight, 900) / 3600;
    const scale = Math.max(.65, Math.min(1.2, innerWidth / 850));
    for (const [left, top] of locations) {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const particleCount = heart ? 100 : 66;
      for (let index = 0; index < particleCount; index++) {
        const angle = fan ? Math.PI * (1.12 + .76 * index / particleCount)
          : index / particleCount * Math.PI * 2;
        const velocity = (fan ? 3 + Math.random() * 8 : 1 + Math.random() * 5) * scale;
        const duration = heart ? 55 + Math.random() * 20 : 35 + Math.random() * 55;
        const heartX = 16 * Math.sin(angle) ** 3;
        const heartY = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle)
          - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
        particles.push({
          x: innerWidth * left,
          y: innerHeight * top,
          vx: heart ? heartX * heartScale : Math.cos(angle) * velocity,
          vy: heart ? -heartY * heartScale : Math.sin(angle) * velocity,
          gravity: heart ? .012 : .045,
          size: 1 + Math.random() * 2,
          color: heart || index % 4 === 0 ? palette[index % palette.length] : color,
          life: duration, duration
        });
      }
    }
    if (!animation) animation = requestAnimationFrame(draw);
  }

  function startShow(now) {
    trialDeadline = null;
    trialTitle.textContent = "สวัสดีปีใหม่!";
    trialMessage.textContent = "ขอให้ปีใหม่นี้มีความสุขครับ!";
    trial.classList.add("trial-year");
    showProgress.hidden = false;
    showProgress.value = 0;
    showStarted = now;
    lastCue = -1;
  }

  function updateTrial(now) {
    if (trialDeadline !== null) {
      const seconds = Math.max(0, Math.ceil((trialDeadline - now) / 1000));
      trialNumber.textContent = seconds;
      if (seconds > 0) return;
      startShow(now);
    }
    if (showStarted === null) return;
    const elapsed = now - showStarted;
    showProgress.value = Math.min(showLength, elapsed) / 1000;
    if (elapsed >= showLength) {
      showStarted = null;
      particles = [];
      return;
    }
    const cue = Math.floor(Math.min(elapsed, finaleStart) / cueInterval);
    if (elapsed >= finaleStart) {
      if (lastCue !== Infinity) fireworks("year");
      lastCue = Infinity;
    } else if (cue !== lastCue) {
      const styles = ["classic", "fan", "classic", "heart", "fan", "classic", "heart"];
      fireworks(styles[cue % styles.length], palettes[Math.floor(cue / 2) % palettes.length]);
      lastCue = cue;
    }
  }

  function update() {
    const { year, celebrating, secondsLeft } = countdownAt(Date.now());
    document.querySelector("#year").textContent = year;
    document.querySelector("#heading").textContent = celebrating ? "สวัสดีปีใหม่" : "เคานต์ดาวน์ปีใหม่";
    document.querySelector(".zone").hidden = celebrating;
    document.querySelector(".clock").hidden = celebrating;
    const values = { days: Math.floor(secondsLeft / 86400), hours: Math.floor(secondsLeft / 3600) % 24,
      minutes: Math.floor(secondsLeft / 60) % 60, seconds: secondsLeft % 60 };
    for (const [unit, value] of Object.entries(values)) {
      document.getElementById(unit).textContent = String(value).padStart(2, "0");
    }
    if (celebrating && celebratingYear !== year) {
      celebratingYear = year;
      message.textContent = "ขอให้ปีใหม่นี้มีความสุขครับ!";
      if (!trial.open) openTrial(false);
    }
  }

  addEventListener("resize", resize);
  motion.addEventListener("change", () => {
    if (!motion.matches || !animation) return;
    cancelAnimationFrame(animation);
    animation = previousFrame = 0;
    particles = [];
    context.clearRect(0, 0, innerWidth, innerHeight);
  });
  function openTrial(countdown) {
    trial.classList.remove("trial-year");
    trialTitle.textContent = "ทดลองนับถอยหลัง";
    trialNumber.textContent = "10";
    trialMessage.textContent = "";
    showProgress.hidden = true;
    particles = [];
    trial.insertBefore(canvas, trialContent);
    trial.showModal();
    const now = performance.now();
    if (countdown) trialDeadline = now + 10000;
    else startShow(now);
  }

  document.querySelector("#preview").addEventListener("click", () => openTrial(false));
  document.querySelector("#trial-start").addEventListener("click", () => openTrial(true));
  trial.querySelector(".trial-close").addEventListener("click", () => trial.close());
  trial.addEventListener("close", () => {
    trialDeadline = null;
    showStarted = null;
    particles = [];
    document.body.prepend(canvas);
  });
  resize();
  update();
  setInterval(() => {
    update();
    if (trial.open) updateTrial(performance.now());
  }, 100);
}
