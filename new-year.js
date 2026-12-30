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
  const colors = ["#ffcd8a", "#f386c2", "#a29bff", "#9ee7ff", "#fff0d9"];
  let particles = [];
  let animation = 0;
  let previousFrame = 0;
  let celebratingYear;
  let trialDeadline = null;
  let nextBurst = 0;
  let burstsRemaining = 0;
  let trialStyle = "classic";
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

  function fireworks(fullScreen = false, style = "classic") {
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
                life: 180, duration: 180
              });
            }
          }
        }
      }
      if (!animation) animation = requestAnimationFrame(draw);
      return;
    }
    const heart = style === "heart";
    const locations = heart
      ? fullScreen ? [[.25, .24], [.75, .24], [.25, .72], [.75, .72]] : [[.27, .25], [.73, .25]]
      : fullScreen
      ? Array.from({ length: 6 }, (_, index) => [(index % 3 + .3 + Math.random() * .4) / 3,
        (Math.floor(index / 3) + .3 + Math.random() * .4) / 2])
      : [[.17, .25], [.82, .21], [.68, .52], [.32, .43]];
    const heartColors = ["#ff87bd", "#ffc2db", "#fff2f8"];
    const heartScale = Math.min(innerWidth, innerHeight, 900) / 3600;
    for (const [left, top] of locations) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const particleCount = heart ? 90 : 55;
      for (let index = 0; index < particleCount; index++) {
        const angle = index / particleCount * Math.PI * 2;
        const velocity = 1 + Math.random() * 4;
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
          color: heart ? heartColors[index % heartColors.length] : color,
          life: duration, duration
        });
      }
    }
    if (!animation) animation = requestAnimationFrame(draw);
  }

  function updateTrial(now) {
    if (trialDeadline !== null) {
      const seconds = Math.max(0, Math.ceil((trialDeadline - now) / 1000));
      trialNumber.textContent = seconds;
      if (seconds > 0) return;
      trialDeadline = null;
      trialTitle.textContent = "สวัสดีปีใหม่!";
      trial.classList.toggle("trial-year", trialStyle === "year");
      trialMessage.textContent = trialStyle === "year"
        ? "2027 · ขอให้ปีใหม่นี้มีความสุขครับ!"
        : "ขอให้ปีใหม่นี้มีความสุขครับ!";
      burstsRemaining = trialStyle === "year" ? 1 : 5;
      nextBurst = now;
    }
    if (burstsRemaining > 0 && now >= nextBurst) {
      fireworks(true, trialStyle);
      burstsRemaining--;
      nextBurst = now + 650;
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
      fireworks();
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
  document.querySelector("#preview").addEventListener("click", () => {
    message.textContent = "ขอให้ปีใหม่นี้มีความสุขครับ!";
    fireworks(false, document.querySelector('input[name="firework"]:checked').value);
  });
  document.querySelector("#trial-start").addEventListener("click", () => {
    trialStyle = document.querySelector('input[name="firework"]:checked').value;
    trial.classList.remove("trial-year");
    trialTitle.textContent = "ทดลองนับถอยหลัง";
    trialNumber.textContent = "10";
    trialMessage.textContent = "";
    particles = [];
    trial.insertBefore(canvas, trialContent);
    trial.showModal();
    trialDeadline = performance.now() + 10000;
  });
  trial.querySelector(".trial-close").addEventListener("click", () => trial.close());
  trial.addEventListener("close", () => {
    trialDeadline = null;
    burstsRemaining = 0;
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
