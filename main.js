const stages = [
  {
    id: 0,
    label: "Mortal dreamling",
    text:
      "For reasons known only to the gods, some creatures are brushed by passing dreams. " +
      "Most slumber on in obscurity, their potential unnoticed even by themselves.",
    image: "creature_base.png",
    imageScale: 1.02,
    glowBoost: 0.0
  },
  {
    id: 1,
    label: "Divine tether",
    text:
      "On very rare occasions, a god takes notice. A fragile tether forms, and power begins to " +
      "flow from the god's dreaming mind into the creature, elevating it to a demideity.",
    image: "creature_demideity.png",
    imageScale: 1.04,
    glowBoost: 0.18
  },
  {
    id: 2,
    label: "Celestial scar",
    text:
      "If the creature draws too deeply, paranoid gods strike. Their clash scours reality itself, " +
      "sometimes scarring the creature instead of destroying it—imbuing it with the very celestial " +
      "might they feared.",
    image: "creature_celestial.png",
    imageScale: 1.08,
    glowBoost: 0.35
  }
];

const sceneEl = document.querySelector(".scene");
const imageEl = document.getElementById("creature-image");
const labelEl = document.getElementById("stage-label");
const textEl = document.getElementById("stage-text");
const dots = Array.from(document.querySelectorAll(".stage-dot"));
const glowEl = document.querySelector(".creature-glow");
const frameEl = document.querySelector(".creature-frame");

let currentStageIndex = 0;
let isTransitioning = false;

function setStage(index, { animateDirection = 1 } = {}) {
  if (isTransitioning || index === currentStageIndex) return;
  const next = stages[index];
  if (!next) return;

  isTransitioning = true;
  const prevIndex = currentStageIndex;
  currentStageIndex = index;

  sceneEl.classList.remove(`scene--stage-${prevIndex}`);
  sceneEl.classList.add(`scene--stage-${index}`);

  dots.forEach((dot) => {
    const dotStage = Number(dot.dataset.stage);
    dot.classList.toggle("is-active", dotStage === index);
  });

  imageEl.style.transition = "transform 220ms ease, opacity 180ms ease, filter 220ms ease";
  imageEl.style.opacity = "0";
  imageEl.style.transform = `translateX(${animateDirection * -10}px) scale(${stages[prevIndex].imageScale})`;

  window.setTimeout(() => {
    imageEl.src = next.image;
    imageEl.onload = () => {
      imageEl.style.filter = "drop-shadow(0 12px 28px rgba(0,0,0,0.8))";
      imageEl.style.transform = `translateX(${animateDirection * 6}px) scale(${next.imageScale})`;
      imageEl.style.opacity = "1";
      window.setTimeout(() => {
        imageEl.style.transform = `translateX(0px) scale(${next.imageScale})`;
      }, 160);
    };

    labelEl.textContent = next.label;
    textEl.textContent = next.text;

    const baseOpacity = 0.35;
    const targetOpacity = baseOpacity + next.glowBoost;
    glowEl.style.opacity = targetOpacity.toString();

    window.setTimeout(() => {
      isTransitioning = false;
    }, 260);
  }, 160);
}

function nextStage() {
  const nextIndex = (currentStageIndex + 1) % stages.length;
  setStage(nextIndex, { animateDirection: 1 });
}

// Tap / click cycle
frameEl.addEventListener("click", () => {
  nextStage();
});

frameEl.addEventListener("touchend", (event) => {
  event.preventDefault();
  nextStage();
});

// Dots direct select
dots.forEach((dot) => {
  const targetStage = Number(dot.dataset.stage);
  const go = () => {
    const direction = targetStage > currentStageIndex ? 1 : -1;
    setStage(targetStage, { animateDirection: direction });
  };
  dot.addEventListener("click", go);
  dot.addEventListener("touchend", (e) => {
    e.preventDefault();
    go();
  });
});

// Gentle breathing animation for tether
function animateTether() {
  const line = document.querySelector(".tether-line");
  if (!line) return;
  let phase = 0;

  function tick() {
    phase += 0.02;
    const base = currentStageIndex === 2 ? 0.55 : currentStageIndex === 1 ? 0.45 : 0.3;
    const pulse = Math.sin(phase) * 0.05;
    line.style.opacity = (base + pulse).toString();
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// Initial state
(function init() {
  sceneEl.classList.add("scene--stage-0");
  imageEl.src = stages[0].image;
  imageEl.style.opacity = "1";
  imageEl.style.transform = `scale(${stages[0].imageScale})`;
  labelEl.textContent = stages[0].label;
  textEl.textContent = stages[0].text;
  dots[0].classList.add("is-active");
  animateTether();
})();