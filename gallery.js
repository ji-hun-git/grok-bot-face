/** Gallery landing: cards with lazy-loaded live iframe previews. */
const COMPONENTS = [
  { path: "face/", vw: 700, title: "Bot face", desc: "The bot's blue avatar, alive: eyes follow the cursor, blinks, jelly breathing, lobe wobble, click bounce, sleepy dashes.", tag: "Character" },
  { path: "overlays/live-activity/", vw: 640, title: "Live Activity pill", desc: "13 Dynamic-Island-style variants with a dot-collapse spring morph.", tag: "Overlay" },
  { path: "overlays/tab-switchers/", vw: 1100, title: "Physics tab switchers", desc: "Segmented squash pill, spotlight nav, radial HUD, elastic toggle, sidebar line, tilt card.", tag: "Navigation" },
  { path: "overlays/liquid-glass/", vw: 1100, title: "Liquid glass controls", desc: "Refractive glass buttons, Deploy → spinner → Deployed, droplet tab indicator.", tag: "Controls" },
  { path: "overlays/widgets/", title: "Live widgets grid", desc: "15 cards with ticking numbers, sparklines, rings, EKG, timers and music progress.", tag: "Widgets" },
  { path: "overlays/widget-board/", title: "Flat widget board", desc: "Chevron morph, Start → stop, swipe-to-archive, bubbles, compass, habits, captions.", tag: "Widgets" },
  { path: "overlays/voice-recorder/", vw: 760, title: "Voice recorder pill", desc: "Liquid glass pill with audio-reactive glow and blob-edge wobble.", tag: "Overlay" },
  { path: "overlays/side-drawer/", title: "Side navigation drawer", desc: "Icon rail + spring drawer, sliding highlight, nested document tree.", tag: "Navigation" },
];

const gallery = document.getElementById("components");
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const frame = e.target.querySelector("iframe");
      if (frame && !frame.src) frame.src = frame.dataset.src;
      io.unobserve(e.target);
    }
  },
  { rootMargin: "200px" }
);

COMPONENTS.forEach((c, i) => {
  const card = document.createElement("a");
  card.className = "card";
  card.href = c.path;
  card.innerHTML = `
    <div class="preview" data-vw="${c.vw || 1000}">
      <iframe src="${c.path}?embed=1" title="${c.title} preview" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>
      <span class="preview-mask"></span>
    </div>
    <div class="meta">
      <span class="tag">${c.tag}</span>
      <h2>${c.title}</h2>
      <p>${c.desc}</p>
    </div>`;
  gallery.appendChild(card);
  io.observe(card);
});

/* Scale each preview so the embedded page is rendered at a 1280×800 virtual
   viewport and shrunk to the card width. */
function fitPreviews() {
  document.querySelectorAll(".preview").forEach((p) => {
    const f = p.querySelector("iframe");
    const vw = +(p.dataset.vw || 1000);
    const scale = p.clientWidth / vw;
    f.style.width = `${vw}px`;
    f.style.height = `${p.clientHeight / scale}px`;
    f.style.transform = `scale(${scale})`;
  });
}
window.addEventListener("resize", fitPreviews);
fitPreviews();
