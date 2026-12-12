// ============================================================
//  YOUR PROJECT LIST — edit this file to add projects.
// ============================================================
//
//  To add a project:
//    1. Put its files in a new folder, e.g.  widgets/my-thing/index.html
//    2. Copy one of the entries below and change the fields.
//
//  Fields:
//    title   – name shown on the card
//    desc    – one or two sentences
//    url     – where "Try it" goes (a local folder or any web link)
//    source  – where "Source" goes (leave "" to hide the button)
//    tags    – words used for filtering
//    emoji   – the card icon
//    date    – YYYY-MM-DD (newest show first)
// ============================================================

// Change this to your GitHub repo link
const SITE_REPO = "https://github.com/saucebossjr/project-lab";

const PROJECTS = [
  {
    title: "Gym Log",
    desc: "A two-person lifting log with eight workout plans, one exercise at a time, a rest timer, strength ranks by muscle, and a leaderboard that syncs encrypted to GitHub.",
    url: "widgets/upper/",
    source: "widgets/upper/index.html",
    tags: ["widget", "fitness"],
    emoji: "🏋️",
    date: "2026-12-12"
  },
  {
    title: "Focus Timer",
    desc: "A Pomodoro timer with work/break cycles, a progress ring, and a chime when time is up.",
    url: "widgets/pomodoro/",
    source: "widgets/pomodoro/index.html",
    tags: ["widget", "productivity"],
    emoji: "⏱️",
    date: "2026-12-09"
  },
  {
    title: "Palette Maker",
    desc: "Press space to generate color palettes. Lock the colors you like and click any swatch to copy its hex code.",
    url: "widgets/palette/",
    source: "widgets/palette/index.html",
    tags: ["widget", "design"],
    emoji: "🎨",
    date: "2026-12-08"
  }
];
