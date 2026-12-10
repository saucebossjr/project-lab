# Project Lab

My open-source projects and widgets, all hosted free on GitHub Pages.

Live site: https://saucebossjr.github.io/project-lab/

## Put it online (one-time setup)

1. On GitHub, create a new **public** repository.
   - If you name it `YOUR-USERNAME.github.io`, the site lives at `https://YOUR-USERNAME.github.io/`.
   - Any other name (for example `projects`) puts it at `https://YOUR-USERNAME.github.io/projects/`.
2. Click **Add file → Upload files** and drag in everything from this folder, including the `css`, `js` and `widgets` folders. Then click **Commit changes**.
3. Open **Settings → Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, choose the branch `main` and the folder `/ (root)`, then **Save**.
4. Wait a minute or two and your site will be live at the address shown on that page.
5. In `js/projects.js`, change `SITE_REPO` to your repo's link so the "View on GitHub" button shows up.

## Add a new project

1. Make a folder: `widgets/my-new-thing/` and put an `index.html` inside it (self-contained HTML/CSS/JS works best).
2. Open `js/projects.js` and add an entry:

```js
{
  title: "My New Thing",
  desc: "What it does in a sentence.",
  url: "widgets/my-new-thing/",
  source: "widgets/my-new-thing/index.html",
  tags: ["widget", "fun"],
  emoji: "✨",
  date: "2026-12-10"
},
```

3. Upload or commit the changes. The site updates on its own within a minute or two.

Projects hosted somewhere else? Just set `url` to their link.

## Folder layout

```
index.html          the gallery page
css/style.css       site styles
js/projects.js      ← your project list (edit this)
js/app.js           search + tag filtering
widgets/            one folder per project
.nojekyll           tells GitHub Pages to serve files as-is
```

## License

MIT. See [LICENSE](LICENSE). Use anything here however you like.
