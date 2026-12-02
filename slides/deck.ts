import Reveal, { type RevealConfig } from "reveal.js";
import Notes from "reveal.js/plugin/notes";

const portrait = window.matchMedia("(orientation: portrait) and (max-width: 760px)");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
const print = window.matchMedia("print");
const slideSize = () => portrait.matches ? { width: 800, height: 1240 } : { width: 1280, height: 720 };
const motion = (): RevealConfig => ({
  transition: reduced.matches ? "none" : "fade",
  autoAnimate: !reduced.matches,
});

const pacing = { totalTime: 60 * 60 };
const acts = [["open", "Open"], ["frame", "Frame"], ["demo", "Live demo"], ["evidence", "Evidence"], ["close", "Close"]] as const;
const palette = getComputedStyle(document.documentElement);
const slides = [...document.querySelectorAll<HTMLElement>(".slides > section")];
const demoStations = new Set(slides.map((slide) => slide.dataset.demoStation).filter(Boolean)).size;

const tones: Record<string, string> = {
  amber: "--glow-amber",
  blue: "--glow-blue",
  crimson: "--glow-crimson",
  emerald: "--glow-emerald",
  violet: "--glow-violet",
};

for (const slide of slides) {
  slide.dataset.backgroundColor = palette.getPropertyValue("--bg").trim();
  const glow = tones[slide.dataset.tone ?? "amber"] ?? "--glow-amber";
  slide.dataset.backgroundGradient = palette.getPropertyValue(glow).trim();

  const tracker = document.createElement("ol");
  tracker.className = "acts";
  tracker.setAttribute("aria-label", "Session progress");
  for (const [act, label] of acts) {
    const item = tracker.appendChild(document.createElement("li"));
    item.textContent = label;
    if (act === slide.dataset.act) item.setAttribute("aria-current", "step");
  }
  slide.append(tracker);

  const { demoStation, demoLabel } = slide.dataset;
  if (demoStation) {
    const hud = document.createElement("p");
    hud.className = "demo-hud";
    hud.innerHTML = '<i aria-hidden="true"></i>Live demo <b></b>';
    hud.querySelector("b")!.textContent = `${demoStation}/${String(demoStations).padStart(2, "0")} · ${demoLabel}`;
    slide.prepend(hud);
  }
}

const timers = [...document.querySelectorAll<HTMLElement>("[data-countdown]")].map((root) => {
  const seconds = Number(root.dataset.countdown);
  root.innerHTML = '<button type="button"></button><span class="ring" aria-hidden="true"><span></span></span><span class="sr-only" role="status"></span>';
  const button = root.querySelector("button")!;
  const ring = root.querySelector<HTMLElement>(".ring")!;
  const status = root.querySelector('[role="status"]')!;
  let deadline = 0;
  let tick = 0;

  const format = (left: number) => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const render = (left: number) => {
    ring.style.setProperty("--progress", String(left / seconds));
    ring.firstElementChild!.textContent = format(left);
  };
  const reset = () => {
    window.clearInterval(tick);
    deadline = 0;
    root.classList.remove("running", "done");
    button.textContent = `Start ${seconds} s timer`;
    status.textContent = "";
    render(seconds);
  };
  const update = () => {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    render(left);
    if (left > 0) return;
    window.clearInterval(tick);
    root.classList.replace("running", "done");
    status.textContent = "Time is up.";
  };

  button.addEventListener("click", () => {
    if (deadline) return reset();
    deadline = Date.now() + seconds * 1000;
    root.classList.add("running");
    button.textContent = "Reset timer";
    status.textContent = `Timer started: ${seconds} seconds.`;
    tick = window.setInterval(update, 250);
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") event.stopPropagation();
  });
  reset();
  return reset;
});

await Reveal.initialize({
  ...slideSize(),
  margin: 0.04,
  center: false,
  hash: true,
  slideNumber: "c/t",
  controlsTutorial: false,
  controlsBackArrows: "visible",
  scrollActivationWidth: 0,
  ...motion(),
  ...pacing,
  transitionSpeed: "fast",
  backgroundTransition: "fade",
  autoAnimateDuration: 0.7,
  autoAnimateEasing: "cubic-bezier(.2, .8, .2, 1)",
  plugins: [Notes],
});

portrait.addEventListener("change", () => Reveal.configure(slideSize()));

let eyes = Reveal.getCurrentSlide().querySelectorAll<SVGGElement>(".avatar-gaze");
const rest = () => eyes.forEach((eye) => eye.style.removeProperty("transform"));

window.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return rest();
  if (!mouse.matches || reduced.matches || print.matches || Reveal.isOverview()) return;
  for (const eye of eyes) {
    const face = eye.ownerSVGElement!.getBoundingClientRect();
    const x = event.clientX - (face.left + face.width / 2);
    const y = event.clientY - (face.top + face.height / 2);
    const scale = 8 / Math.max(140, Math.hypot(x, y));
    eye.style.transform = `translate(${x * scale}px, ${y * scale}px)`;
  }
});

const expression = document.querySelector<HTMLElement>(".expression")!;
const image = expression.querySelector("img")!;
const button = expression.querySelector("button")!;
const still = image.getAttribute("src")!;
function showExpression(playing: boolean) {
  const source = playing ? image.dataset.animation! : still;
  if (image.getAttribute("src") !== source) image.src = source;
  button.textContent = playing ? "Stop avatar animation" : "Play avatar animation";
}

button.hidden = reduced.matches;
button.addEventListener("click", () => showExpression(image.getAttribute("src") === still));
button.addEventListener("keydown", (event) => {
  if (event.key === " ") event.stopPropagation();
});

function resetSlide() {
  rest();
  showExpression(false);
}
const resetTimers = () => timers.forEach((reset) => reset());

Reveal.on("slidechanged", () => {
  resetSlide();
  resetTimers();
  eyes = Reveal.getCurrentSlide().querySelectorAll<SVGGElement>(".avatar-gaze");
});
Reveal.on("overviewshown", () => {
  resetSlide();
  resetTimers();
});
window.addEventListener("blur", rest);
document.documentElement.addEventListener("pointerleave", rest);
document.addEventListener("visibilitychange", resetSlide);
window.addEventListener("beforeprint", () => {
  resetSlide();
  resetTimers();
});
print.addEventListener("change", resetSlide);
mouse.addEventListener("change", rest);
reduced.addEventListener("change", () => {
  Reveal.configure(motion());
  button.hidden = reduced.matches;
  resetSlide();
});
