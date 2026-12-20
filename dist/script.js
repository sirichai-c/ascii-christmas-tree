(() => {
  const canvas = document.querySelector("#scene");
  const ctx = canvas.getContext("2d");
  const root = document.documentElement;
  const themeToggle = document.querySelector("#themeToggle");
  const dockToggle = document.querySelector("#dockToggle");
  const dockBody = document.querySelector("#dockBody");
  let lightMode = false;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compactViewport = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const limitedCpu = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  const lowPower = compactViewport || limitedCpu;
  const targetFrameInterval = lowPower ? 1000 / 30 : 0;
  const monoFont = getComputedStyle(root).getPropertyValue("--mono").trim() || "monospace";

  const ui = {
    countdown: document.querySelector("#countdown"),
    wish: document.querySelector("#wishLine"),
    command: document.querySelector("#commandChip code"),
    clock: document.querySelector("#clock"),
    rotation: document.querySelector("#rotationStat"),
    chars: document.querySelector("#charsStat"),
    lights: document.querySelector("#lightsStat"),
    fps: document.querySelector("#fpsStat"),
  };

  const themes = {
    javascript: {
      label: "JAVASCRIPT", accent: "#65ff9a", rgb: "101, 255, 154",
      leaf: ["{", "}", "[", "]", "*", "+", ";", "=", ">", "?"],
      tokens: ["JavaScript", "const", "async", "await", "=>"],
      lights: ["#ffe475", "#52d9ff", "#ff6685", "#ffffff"],
      wish: "await newYear.launch(2027);", command: "npm run new-year -- --2027",
    },
    python: {
      label: "PYTHON", accent: "#58d8ff", rgb: "88, 216, 255",
      leaf: ["(", ")", "[", "]", "*", ":", "_", "+", "=", "#"],
      tokens: ["Python", "def", "import", "lambda", "True"],
      lights: ["#ffd343", "#58d8ff", "#ffffff", "#ff72b6"],
      wish: "new_year.launch(2027)", command: "python new_year.py --year=2027",
    },
    cpp: {
      label: "C++", accent: "#9baeff", rgb: "155, 174, 255",
      leaf: ["<", ">", "{", "}", "*", ":", ";", "+", "&", "#"],
      tokens: ["C++", "std::", "cout", "vector", "int"],
      lights: ["#8da7ff", "#ff5f70", "#ffffff", "#ffe475"],
      wish: 'std::cout << "HELLO 2027";', command: "g++ new_year.cpp && ./new_year",
    },
    rust: {
      label: "RUST", accent: "#ff986a", rgb: "255, 152, 106",
      leaf: ["{", "}", "(", ")", "*", "&", ":", "+", "=", "!"],
      tokens: ["Rust", "fn", "mut", "crate", "Ok"],
      lights: ["#ff986a", "#ffe475", "#56e3c2", "#ffffff"],
      wish: 'println!("HELLO 2027");', command: "cargo run --release --year 2027",
    },
    html: {
      label: "HTML + CSS", accent: "#ff7285", rgb: "255, 114, 133",
      leaf: ["<", ">", "/", "=", "*", ".", "#", "{", "}", ";"],
      tokens: ["HTML", "<div>", "class", "CSS", "</>"],
      lights: ["#ff7285", "#65a8ff", "#ffe475", "#ffffff"],
      wish: "<h1>HELLO 2027</h1>", command: "open 2027.html --with=party.css",
    },
  };

  const lightColors = new Map(
    Object.values(themes).flatMap(({ accent, lights }) =>
      [accent, ...lights].map((hex) => [
        hex,
        hex.slice(1).match(/../g).map((channel) => Math.round(parseInt(channel, 16) * .38)),
      ])
    )
  );

  function sceneColor(color) {
    const channels = lightMode && lightColors.get(color);
    return channels ? `rgb(${channels.join(", ")})` : color;
  }

  const state = {
    lang: "javascript",
    spin: !reducedMotion,
    lights: true,
    snow: !reducedMotion,
    glow: !lowPower,
    angle: 0.34,
    velocity: 0.32,
    reveal: 0,
    dragging: false,
    moved: 0,
    lastX: 0,
    lastTime: 0,
  };

  let width = innerWidth;
  let height = innerHeight;
  let dpr = 1;
  let treePoints = [];
  let garlandPoints = [];
  let snow = [];
  let stars = [];
  let particles = [];
  let rockets = [];
  let skyFlash = 0;
  let lastFrame = performance.now();
  let lastRender = 0;
  let lastStatsUpdate = 0;
  let smoothedFps = 60;
  let nextFirework = performance.now() + (lowPower ? 3200 : 650);
  let angleCos = Math.cos(state.angle);
  let angleSin = Math.sin(state.angle);
  let backgroundGradient;
  let snowBankGradient;
  let currentCharacterCount = 0;
  let currentLightCount = 0;

  const random = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));

  function getTreeLayout() {
    const topSafe = width < 620 ? 78 : 88;
    const bottomSafe = width < 620 ? 142 : 158;
    const available = Math.max(330, height - topSafe - bottomSafe);
    const widthLimit = width < 620 ? width * 1.08 : 790;
    const treeH = Math.min(available * .88, widthLimit);
    return {
      treeH,
      centerY: topSafe + available * .5 - 4,
    };
  }

  function resize() {
    width = innerWidth;
    height = innerHeight;
    dpr = lowPower
      ? Math.min(devicePixelRatio || 1, width < 500 ? 1 : 1.2)
      : Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateBackgroundGradients();
    createScene();
  }

  function updateBackgroundGradients() {
    backgroundGradient = ctx.createRadialGradient(width * .52, height * .43, 20, width * .52, height * .43, Math.max(width, height) * .7);
    backgroundGradient.addColorStop(0, lightMode ? "#fafffc" : "#090b0b");
    backgroundGradient.addColorStop(.55, lightMode ? "#eaf4ee" : "#050606");
    backgroundGradient.addColorStop(1, lightMode ? "#d6e7dd" : "#020303");
    const groundY = height - Math.max(76, height * .085);
    snowBankGradient = ctx.createLinearGradient(0, groundY, 0, height);
    snowBankGradient.addColorStop(0, lightMode ? "rgba(86, 143, 159, .22)" : "rgba(212, 247, 255, .17)");
    snowBankGradient.addColorStop(1, lightMode ? "rgba(107, 170, 184, .08)" : "rgba(90, 148, 170, .025)");
  }

  function createScene() {
    const theme = themes[state.lang];
    treePoints = [];
    garlandPoints = [];
    const layers = lowPower ? 30 : 58;
    const { treeH } = getTreeLayout();
    const baseR = treeH * .34;
    const radiusAt = (yN) => {
      const localTier = yN >= .999 ? 1 : (yN * 7) % 1;
      const tierRamp = .8 + localTier * .2;
      return baseR * (.08 + yN * .92) * tierRamp;
    };

    for (let layer = 0; layer < layers; layer += 1) {
      const yN = layer / (layers - 1);
      const radius = radiusAt(yN);
      const count = Math.max(6, Math.floor(radius / (lowPower ? 6.4 : 4.1)));
      for (let index = 0; index < count; index += 1) {
        if (Math.random() < .075) continue;
        const theta = (index / count) * Math.PI * 2 + layer * .29;
        const inward = random(.82, 1.02);
        const isLight = Math.random() < .045 && yN > .12;
        treePoints.push({
          x: Math.cos(theta) * radius * inward,
          y: -treeH / 2 + yN * treeH,
          z: Math.sin(theta) * radius * inward,
          yN,
          char: pick(theme.leaf),
          type: isLight ? "light" : "leaf",
          color: isLight ? pick(theme.lights) : theme.accent,
          phase: random(0, Math.PI * 2),
        });
      }
    }

    // Dedicated code labels: evenly distributed, large, and attached to the
    // outer surface so language words remain readable while the tree rotates.
    const tokenRings = lowPower ? 1 : 2;
    for (let ring = 0; ring < tokenRings; ring += 1) {
      theme.tokens.forEach((token, index) => {
        const yN = .2 + ((index * .127 + ring * .29) % .62);
        const theta = (index / theme.tokens.length) * Math.PI * 2 + ring * 1.43;
        const radius = radiusAt(yN) * 1.025;
        treePoints.push({
          x: Math.cos(theta) * radius,
          y: -treeH / 2 + yN * treeH,
          z: Math.sin(theta) * radius,
          yN,
          char: token,
          type: "token",
          color: "#ffffff",
          phase: ring + index,
        });
      });
    }

    const garlandTurns = lowPower ? 1 : 2;
    const garlandSteps = lowPower ? 82 : 135;
    for (let turn = 0; turn < garlandTurns; turn += 1) {
      for (let step = 0; step < garlandSteps; step += 1) {
        const yN = .13 + (step / (garlandSteps - 1)) * .78;
        const theta = yN * Math.PI * 6 + turn * Math.PI * .67;
        const radius = radiusAt(yN) * 1.02;
        garlandPoints.push({
          x: Math.cos(theta) * radius,
          y: -treeH / 2 + yN * treeH,
          z: Math.sin(theta) * radius,
          yN,
          char: step % 3 === 0 ? "@" : "·",
        });
      }
    }

    const starCount = lowPower ? Math.min(72, Math.floor(width / 10)) : Math.min(170, Math.floor(width / 7));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * .82,
      size: random(.4, 1.7),
      alpha: random(.08, .48),
      phase: random(0, Math.PI * 2),
    }));

    const snowCount = lowPower ? Math.min(88, Math.floor(width / 7)) : Math.min(210, Math.floor(width / 5));
    snow = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: random(.5, 1.8),
      speed: random(12, 52),
      drift: random(-9, 9),
      alpha: random(.16, .76),
      phase: random(0, Math.PI * 2),
    }));
  }

  function project(point, centerX, centerY, scale = 1) {
    const x = point.x * angleCos - point.z * angleSin;
    const z = point.x * angleSin + point.z * angleCos;
    const perspective = 850 / (850 - z);
    return { x: centerX + x * perspective * scale, y: centerY + point.y * perspective * scale, z, p: perspective };
  }

  function drawBackground(time) {
    ctx.fillStyle = backgroundGradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = lightMode ? "rgba(38, 78, 59, .08)" : "rgba(255,255,255,.04)";
    const gridStep = lowPower ? 58 : 42;
    for (let x = 0; x < width; x += gridStep) ctx.fillRect(x, 0, 1, height);
    for (let y = 0; y < height; y += gridStep) ctx.fillRect(0, y, width, 1);

    for (const star of stars) {
      ctx.globalAlpha = star.alpha * (.72 + Math.sin(time * .001 + star.phase) * .28);
      ctx.fillStyle = lightMode ? "#477965" : "#d9ffea";
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;

    // Snow bank along the horizon.
    const groundY = height - Math.max(76, height * .085);
    ctx.beginPath();
    ctx.moveTo(0, groundY + 8);
    for (let x = 0; x <= width; x += 32) {
      ctx.lineTo(x, groundY + Math.sin(x * .018 + time * .00025) * 7 + Math.sin(x * .007) * 5);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fillStyle = snowBankGradient;
    ctx.fill();
    ctx.strokeStyle = lightMode ? "rgba(51, 111, 127, .3)" : "rgba(225, 251, 255, .2)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawTree(time) {
    const theme = themes[state.lang];
    const mobile = width < 700;
    const centerX = mobile ? width * .52 : width * .52;
    const layout = getTreeLayout();
    const centerY = layout.centerY;
    // The tree height is already width-capped in createScene, so it should not
    // be scaled down a second time on phones.
    const scale = 1;
    const projected = [];
    let lightCount = 0;

    for (const point of treePoints) {
      if (point.yN > state.reveal) continue;
      const screen = project(point, centerX, centerY, scale);
      projected.push({ ...point, ...screen });
      if (point.type === "light") lightCount += 1;
    }
    projected.sort((a, b) => a.z - b.z);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const point of projected) {
      const depth = clamp((point.z + 240) / 480, 0, 1);
      const twinkle = .5 + .5 * Math.sin(time * .004 + point.phase);
      let alpha = .34 + depth * .66;
      let color = sceneColor(point.color);
      let size = (point.type === "token" ? 11.5 : 9) * point.p * scale;

      if (point.type === "light") {
        if (!state.lights) { color = "#476052"; alpha = .35; }
        else {
          alpha = .52 + twinkle * .48;
          size = 10.5 * point.p * scale;
          if (state.glow) {
            ctx.globalAlpha = alpha * .25;
            ctx.shadowBlur = 18;
            ctx.shadowColor = color;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5.5 * point.p, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (point.type === "token") {
        color = lightMode ? "#17362a" : "#f4fff7";
        alpha = .72 + depth * .25;
        size = 11.5 * point.p * scale;
      }

      const fontSize = Math.max(point.type === "token" ? 9 : 6.5, size);
      ctx.font = `700 ${fontSize}px ${monoFont}`;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = state.glow && depth > .45 ? (point.type === "token" ? 8 : 7) : 0;
      ctx.shadowColor = point.type === "token" ? theme.accent : color;
      ctx.fillStyle = color;
      ctx.fillText(point.char, point.x, point.y);
    }

    if (state.reveal > .5) {
      const garland = garlandPoints
        .filter((p) => p.yN <= state.reveal)
        .map((p) => ({ ...p, ...project(p, centerX, centerY, scale) }))
        .filter((p) => p.z > -25)
        .sort((a, b) => a.z - b.z);
      ctx.font = `700 ${Math.max(6, 8 * scale)}px ${monoFont}`;
      for (let i = 0; i < garland.length; i += 1) {
        const point = garland[i];
        ctx.globalAlpha = .45 + .5 * Math.sin(time * .002 + i * .3) ** 2;
        ctx.fillStyle = i % 7 === 0 ? (lightMode ? "#796222" : "#fff7c2") : sceneColor(theme.lights[0]);
        ctx.shadowBlur = state.glow ? 8 : 0;
        ctx.shadowColor = theme.lights[0];
        ctx.fillText(point.char, point.x, point.y);
      }
    }

    const treeH = layout.treeH * scale;
    const topY = centerY - treeH / 2 - 21 * scale;
    if (state.reveal > .91) {
      const pulse = 1 + Math.sin(time * .003) * .08;
      ctx.globalAlpha = 1;
      ctx.fillStyle = sceneColor(theme.lights[0]);
      ctx.shadowBlur = state.glow ? 30 : 0;
      ctx.shadowColor = theme.lights[0];
      ctx.font = `${Math.max(23, 35 * scale * pulse)}px ${monoFont}`;
      ctx.fillText("✦", centerX, topY);
    }

    if (state.reveal > .96) {
      const baseY = centerY + treeH / 2;
      ctx.shadowBlur = 0;
      ctx.globalAlpha = .75;
      ctx.fillStyle = "#b77c4f";
      ctx.font = `700 ${Math.max(8, 11 * scale)}px ${monoFont}`;
      // ctx.fillText("[|||||]", centerX, baseY + 2);
      ctx.globalAlpha = .85;
      ctx.fillStyle = sceneColor(theme.accent);
      ctx.font = `700 ${Math.max(7, 9 * scale)}px ${monoFont}`;
      // ctx.fillText("{ CHEERS }   < 2027 />   [ NEW_BEGINNING ]", centerX, baseY + 25 * scale);
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    currentCharacterCount = projected.length;
    currentLightCount = lightCount;
  }

  function drawSnow(dt) {
    if (!state.snow) return;
    ctx.shadowBlur = 0;
    for (const flake of snow) {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(flake.y * .009 + flake.phase) * flake.drift * dt;
      if (flake.y > height + 4) { flake.y = -4; flake.x = Math.random() * width; }
      ctx.globalAlpha = flake.alpha;
      ctx.fillStyle = lightMode ? "#547e91" : "#e9fbff";
      if (flake.size > 1.35) {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(flake.x, flake.y, flake.size, flake.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function launchFirework(targetX = random(width * .16, width * .84), targetY = random(height * .12, height * .45)) {
    if (rockets.length >= (lowPower ? 2 : 6)) return;
    const theme = themes[state.lang];
    const startX = random(width * .22, width * .78);
    rockets.push({
      startX,
      startY: height + 14,
      targetX,
      targetY,
      x: startX,
      y: height + 14,
      age: 0,
      duration: random(.72, 1.08),
      color: pick(theme.lights),
      trail: [],
    });
  }

  function drawFireworks(dt) {
    if (skyFlash > .01) {
      const flash = ctx.createRadialGradient(width * .5, height * .3, 0, width * .5, height * .3, width * .45);
      flash.addColorStop(0, `rgba(255, 245, 211, ${skyFlash * .07})`);
      flash.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = flash;
      ctx.fillRect(0, 0, width, height);
      skyFlash *= Math.pow(.08, dt);
    }

    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const rocket = rockets[i];
      rocket.age += dt;
      const progress = clamp(rocket.age / rocket.duration);
      const eased = 1 - Math.pow(1 - progress, 2.4);
      rocket.x = rocket.startX + (rocket.targetX - rocket.startX) * progress;
      rocket.y = rocket.startY + (rocket.targetY - rocket.startY) * eased;
      rocket.trail.push({ x: rocket.x, y: rocket.y, life: 1 });
      if (rocket.trail.length > (lowPower ? 9 : 18)) rocket.trail.shift();

      ctx.lineCap = "round";
      for (let t = 1; t < rocket.trail.length; t += 1) {
        const alpha = t / rocket.trail.length;
        ctx.beginPath();
        ctx.moveTo(rocket.trail[t - 1].x, rocket.trail[t - 1].y);
        ctx.lineTo(rocket.trail[t].x, rocket.trail[t].y);
        ctx.strokeStyle = `rgba(255, 229, 153, ${alpha * .5})`;
        ctx.lineWidth = 1 + alpha * 1.7;
        ctx.stroke();
      }

      ctx.globalAlpha = .9;
      ctx.fillStyle = sceneColor(rocket.color);
      ctx.shadowBlur = 18;
      ctx.shadowColor = rocket.color;
      ctx.beginPath();
      ctx.arc(rocket.x, rocket.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      if (progress >= 1) {
        burst(rocket.targetX, rocket.targetY, Math.floor(random(lowPower ? 34 : 74, lowPower ? 52 : 126)));
        skyFlash = .9;
        rockets.splice(i, 1);
      }
    }
  }

  function burst(x = width * .52, y = height * .43, amount = 70) {
    const theme = themes[state.lang];
    amount = Math.min(amount, lowPower ? 52 : 126);
    const particleLimit = lowPower ? 120 : 360;
    const overflow = particles.length + amount - particleLimit;
    if (overflow > 0) particles.splice(0, overflow);
    for (let i = 0; i < amount; i += 1) {
      const angle = (i / amount) * Math.PI * 2 + random(-.12, .12);
      const speed = random(38, 145);
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: random(.65, 1.35), age: 0, color: pick(theme.lights), char: pick(["+", "*", "·", "✦"]) });
    }
  }

  function drawParticles(dt) {
    ctx.textAlign = "center";
    ctx.font = `700 10px ${monoFont}`;
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 58 * dt;
      p.vx *= .992;
      const life = 1 - p.age / p.life;
      ctx.globalAlpha = life;
      ctx.fillStyle = sceneColor(p.color);
      ctx.shadowBlur = state.glow ? 10 : 0;
      ctx.shadowColor = p.color;
      ctx.fillText(p.char, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  function frame(now) {
    if (document.hidden) {
      lastFrame = now;
      requestAnimationFrame(frame);
      return;
    }
    if (targetFrameInterval && lastRender && now - lastRender < targetFrameInterval) {
      requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(.04, (now - lastFrame) / 1000 || .016);
    lastFrame = now;
    lastRender = now;
    smoothedFps += ((1 / dt) - smoothedFps) * .04;

    if (!state.dragging) {
      const target = state.spin ? .32 : 0;
      state.velocity += (target - state.velocity) * Math.min(1, dt * 2.2);
      state.angle += state.velocity * dt;
    }
    state.reveal = Math.min(1, state.reveal + dt * .34);
    angleCos = Math.cos(state.angle);
    angleSin = Math.sin(state.angle);

    drawBackground(now);
    drawTree(now);
    drawFireworks(dt);
    drawParticles(dt);
    drawSnow(dt);

    if (!reducedMotion && now >= nextFirework) {
      launchFirework();
      if (!lowPower && Math.random() > .58) setTimeout(() => launchFirework(), 260);
      nextFirework = now + (lowPower ? random(3600, 5600) : random(1050, 2100));
    }

    if (now - lastStatsUpdate > 250) {
      ui.rotation.textContent = `${((((state.angle * 180 / Math.PI) % 360) + 360) % 360).toFixed(1).padStart(5, "0")}°`;
      ui.fps.textContent = Math.round(smoothedFps).toString();
      ui.chars.textContent = currentCharacterCount.toLocaleString("en-US");
      ui.lights.textContent = state.lights ? currentLightCount.toString() : "OFF";
      lastStatsUpdate = now;
    }
    requestAnimationFrame(frame);
  }

  function updateAccent() {
    const { accent, rgb } = themes[state.lang];
    const channels = lightMode ? lightColors.get(accent).join(", ") : rgb;
    root.style.setProperty("--accent", lightMode ? `rgb(${channels})` : accent);
    root.style.setProperty("--accent-rgb", channels);
  }

  themeToggle.addEventListener("click", () => {
    lightMode = !lightMode;
    root.dataset.colorMode = lightMode ? "light" : "dark";
    themeToggle.setAttribute("aria-pressed", String(lightMode));
    themeToggle.title = lightMode ? "Switch to dark mode" : "Switch to light mode";
    updateAccent();
    updateBackgroundGradients();
  });

  function changeLanguage(language) {
    if (!themes[language]) return;
    state.lang = language;
    state.reveal = .02;
    const theme = themes[language];
    updateAccent();
    ui.wish.textContent = theme.wish;
    ui.command.textContent = theme.command;
    document.querySelectorAll(".lang").forEach((button) => {
      const active = button.dataset.lang === language;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active.toString());
    });
    createScene();
    burst(width * .52, height * .43, lowPower ? 24 : 38);
  }

  if (lowPower) {
    root.classList.add("low-power");
    const glowButton = document.querySelector('[data-toggle="glow"]');
    glowButton.classList.remove("active");
    glowButton.setAttribute("aria-pressed", "false");
  }

  dockToggle.addEventListener("click", () => {
    const expanded = dockToggle.getAttribute("aria-expanded") === "true";
    dockToggle.setAttribute("aria-expanded", String(!expanded));
    dockBody.inert = expanded;
  });

  document.querySelectorAll(".lang").forEach((button) => button.addEventListener("click", () => changeLanguage(button.dataset.lang)));

  document.querySelectorAll(".mini-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.toggle;
      state[key] = !state[key];
      button.classList.toggle("active", state[key]);
      button.setAttribute("aria-pressed", state[key].toString());
    });
  });

  document.querySelector("#burstButton").addEventListener("click", () => {
    launchFirework(width * .34, height * .24);
    setTimeout(() => launchFirework(width * (lowPower ? .66 : .52), height * .18), 180);
    if (!lowPower) setTimeout(() => launchFirework(width * .69, height * .27), 360);
  });

  canvas.addEventListener("pointerdown", (event) => {
    state.dragging = true;
    state.moved = 0;
    state.lastX = event.clientX;
    state.lastTime = performance.now();
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.dragging) return;
    const dx = event.clientX - state.lastX;
    const elapsed = Math.max(10, performance.now() - state.lastTime) / 1000;
    state.moved += Math.abs(dx);
    state.angle += dx * .009;
    state.velocity = clamp(dx * .009 / elapsed, -4, 4);
    state.lastX = event.clientX;
    state.lastTime = performance.now();
  });

  canvas.addEventListener("pointerup", (event) => {
    if (state.moved < 7) launchFirework(event.clientX, event.clientY);
    state.dragging = false;
  });
  canvas.addEventListener("pointercancel", () => { state.dragging = false; });

  addEventListener("keydown", (event) => {
    const keys = ["javascript", "python", "cpp", "rust", "html"];
    if (event.key >= "1" && event.key <= "5") changeLanguage(keys[Number(event.key) - 1]);
    if (event.key.toLowerCase() === "b") burst(width * .52, height * .43, 95);
    if (event.key === " " && event.target !== dockToggle) {
      event.preventDefault();
      state.spin = !state.spin;
      const button = document.querySelector('[data-toggle="spin"]');
      button.classList.toggle("active", state.spin);
      button.setAttribute("aria-pressed", state.spin.toString());
    }
  });

  function updateClock() {
    ui.clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date());
    const now = new Date();
    const target = new Date(2027, 0, 1);
    const remaining = Math.max(0, target - now);
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    ui.countdown.textContent = `${String(days).padStart(2, "0")}D : ${String(hours).padStart(2, "0")}H : ${String(minutes).padStart(2, "0")}M : ${String(seconds).padStart(2, "0")}S`;
  }

  addEventListener("resize", resize);
  addEventListener("visibilitychange", () => {
    lastFrame = performance.now();
    lastRender = 0;
    if (!document.hidden) nextFirework = performance.now() + (lowPower ? 3200 : 650);
  });
  updateClock();
  setInterval(updateClock, 1000);
  resize();
  requestAnimationFrame(frame);
})();
