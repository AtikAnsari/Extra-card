/* ==========================================================================
   Muskan-Sorry-Card — Interactive Animations & Card Logic
   ========================================================================== */

(() => {
  const envelopeStage = document.getElementById("envelope-stage");
  const envelopeTrigger = document.getElementById("envelope-trigger");
  const openCardBtn = document.getElementById("open-card-btn");

  const cardStage = document.getElementById("card-stage");
  const smileBtn = document.getElementById("smile-btn");
  const replayBtn = document.getElementById("replay-btn");

  const smileMessage = document.getElementById("smile-message");

  const floatingLayer = document.getElementById("floating-hearts-layer");
  const fallingLayer = document.getElementById("falling-hearts-layer");
  const sparklesLayer = document.getElementById("sparkles-layer");
  const burstLayer = document.getElementById("burst-layer");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let isTransitioning = false;
  let timers = [];

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    timers.push(id);
    return id;
  }

  function clearScheduledTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pickRandom(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  /* --------------------------------------------------------------------------
     Ambient Particles: Floating Pastel Hearts, Falling Tiny Hearts & Sparkles
     -------------------------------------------------------------------------- */

  const pastelHeartColors = [
    "#ffb3c6", // baby pink
    "#ffc8dd", // soft rose
    "#d8c5f8", // soft lavender
    "#ffd1ba", // pastel peach
    "#ff8fab"  // warm pink
  ];

  const fallingHeartSymbols = ["❤️", "🩷", "💕", "💗"];

  function createSvgHeart(color, sizePx) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(sizePx));
    svg.setAttribute("height", String(sizePx));
    svg.style.display = "block";

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
    );
    path.setAttribute("fill", color);
    svg.appendChild(path);
    return svg;
  }

  function spawnFloatingPastelHeart() {
    if (prefersReducedMotion || !floatingLayer) return;
    if (floatingLayer.childElementCount > 18) return;

    const wrapper = document.createElement("span");
    wrapper.className = "floating-heart";
    const size = Math.round(randomBetween(14, 26));
    const color = pickRandom(pastelHeartColors);

    wrapper.style.left = `${randomBetween(4, 96)}%`;
    wrapper.style.setProperty("--dur", `${randomBetween(9, 15).toFixed(2)}s`);
    wrapper.style.setProperty("--sway", `${randomBetween(-28, 28).toFixed(1)}px`);
    wrapper.style.setProperty("--rot-start", `${randomBetween(-18, 18).toFixed(1)}deg`);
    wrapper.style.setProperty("--rot-mid", `${randomBetween(-14, 14).toFixed(1)}deg`);
    wrapper.style.setProperty("--rot-end", `${randomBetween(-20, 20).toFixed(1)}deg`);
    wrapper.style.setProperty("--max-op", randomBetween(0.32, 0.62).toFixed(2));

    wrapper.appendChild(createSvgHeart(color, size));
    wrapper.addEventListener("animationend", () => wrapper.remove(), { once: true });
    floatingLayer.appendChild(wrapper);
  }

  function spawnFallingTinyHeart() {
    if (prefersReducedMotion || !fallingLayer) return;
    if (fallingLayer.childElementCount > 16) return;

    const heart = document.createElement("span");
    heart.className = "falling-heart";
    heart.textContent = pickRandom(fallingHeartSymbols);
    heart.style.left = `${randomBetween(3, 97)}%`;
    heart.style.fontSize = `${randomBetween(10, 16).toFixed(0)}px`;
    heart.style.setProperty("--dur", `${randomBetween(10, 17).toFixed(2)}s`);
    heart.style.setProperty("--sway", `${randomBetween(-26, 26).toFixed(1)}px`);
    heart.style.setProperty("--max-op", randomBetween(0.35, 0.65).toFixed(2));

    heart.addEventListener("animationend", () => heart.remove(), { once: true });
    fallingLayer.appendChild(heart);
  }

  function initSparkles() {
    if (!sparklesLayer) return;
    sparklesLayer.innerHTML = "";
    const count = window.innerWidth < 540 ? 14 : 22;

    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement("span");
      dot.className = "sparkle-dot";
      dot.style.left = `${randomBetween(4, 96).toFixed(1)}%`;
      dot.style.top = `${randomBetween(5, 95).toFixed(1)}%`;
      dot.style.setProperty("--size", `${randomBetween(7, 13).toFixed(0)}px`);
      dot.style.setProperty("--dur", `${randomBetween(2.6, 5.2).toFixed(2)}s`);
      dot.style.animationDelay = `${randomBetween(0, 4).toFixed(2)}s`;
      sparklesLayer.appendChild(dot);
    }
  }

  function startAmbientAnimations() {
    initSparkles();
    if (prefersReducedMotion) return;

    // Seed a few initial floating and falling hearts softly
    for (let i = 0; i < 6; i += 1) {
      window.setTimeout(spawnFloatingPastelHeart, i * 420);
      window.setTimeout(spawnFallingTinyHeart, i * 550);
    }

    window.setInterval(spawnFloatingPastelHeart, 1350);
    window.setInterval(spawnFallingTinyHeart, 1600);
  }

  /* --------------------------------------------------------------------------
     Interactive Particle Bursts (Open & Smile)
     -------------------------------------------------------------------------- */

  function spawnBurst(originEl, symbols, count = 18, spreadX = 150, riseY = 190) {
    if (!burstLayer) return;

    const rect = originEl
      ? originEl.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("span");
      particle.className = "burst-particle";
      particle.textContent = pickRandom(symbols);

      const startOffsetX = randomBetween(-36, 36);
      const startOffsetY = randomBetween(-14, 14);
      particle.style.left = `${centerX + startOffsetX}px`;
      particle.style.top = `${centerY + startOffsetY}px`;
      particle.style.fontSize = `${randomBetween(16, 28).toFixed(0)}px`;

      particle.style.setProperty("--tx", `${randomBetween(-spreadX, spreadX).toFixed(1)}px`);
      particle.style.setProperty("--ty", `${randomBetween(-riseY, -riseY * 0.42).toFixed(1)}px`);
      particle.style.setProperty("--scale", randomBetween(0.95, 1.45).toFixed(2));
      particle.style.setProperty("--rot", `${randomBetween(-35, 35).toFixed(0)}deg`);
      particle.style.setProperty("--dur", `${randomBetween(1.4, 2.5).toFixed(2)}s`);
      particle.style.animationDelay = `${randomBetween(0, 0.28).toFixed(2)}s`;

      particle.addEventListener("animationend", () => particle.remove(), { once: true });
      burstLayer.appendChild(particle);
    }
  }

  /* --------------------------------------------------------------------------
     Opening & Replay Sequences
     -------------------------------------------------------------------------- */

  function openEnvelope() {
    if (isTransitioning || envelopeStage.classList.contains("is-hidden")) return;
    isTransitioning = true;
    clearScheduledTimers();

    envelopeStage.classList.add("is-opening");
    spawnBurst(envelopeTrigger, ["💗", "💖", "✨", "🩷"], 12, 120, 140);

    schedule(() => {
      envelopeStage.classList.add("is-hidden");
      envelopeStage.setAttribute("aria-hidden", "true");

      cardStage.classList.add("is-visible");
      cardStage.setAttribute("aria-hidden", "false");

      // Trigger 3D unfolding on next frame so transitions run cleanly
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          cardStage.classList.add("is-unfolding");
        });
      });

      schedule(() => {
        cardStage.classList.add("is-open");
        isTransitioning = false;
      }, 480);
    }, 760);
  }

  function resetPill(pillEl) {
    pillEl.hidden = true;
    pillEl.classList.remove("is-shown");
  }

  function showPill(pillEl) {
    pillEl.hidden = false;
    pillEl.classList.remove("is-shown");
    // Force reflow so repeat clicks gently re-animate the message
    void pillEl.offsetWidth;
    pillEl.classList.add("is-shown");
  }

  function replayCard() {
    if (isTransitioning) return;
    isTransitioning = true;
    clearScheduledTimers();

    cardStage.classList.remove("is-open", "is-unfolding");

    schedule(() => {
      cardStage.classList.remove("is-visible");
      cardStage.setAttribute("aria-hidden", "true");

      resetPill(smileMessage);

      envelopeStage.classList.remove("is-hidden", "is-opening");
      envelopeStage.setAttribute("aria-hidden", "false");
      window.scrollTo({ top: 0, behavior: "smooth" });

      schedule(() => {
        isTransitioning = false;
        openCardBtn.focus({ preventScroll: true });
      }, 420);
    }, 450);
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */

  openCardBtn.addEventListener("click", openEnvelope);
  envelopeTrigger.addEventListener("click", openEnvelope);
  envelopeTrigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openEnvelope();
    }
  });

  smileBtn.addEventListener("click", () => {
    showPill(smileMessage);
    spawnBurst(smileBtn, ["🌸", "✨", "😊", "💖", "🌷"], 20, 170, 210);
  });

  replayBtn.addEventListener("click", replayCard);

  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(initSparkles, 250);
  });

  startAmbientAnimations();
})();
