# ytea

**ytea** lets you build websites with two tiny dialects that still use **real** HTML, CSS, and JavaScript words.

- `#UI//` — how it looks (layout + style)
- `#Y//` — what it does (logic)

ytea only changes the **shape** of the code (indent, dots, `@ids`). It never invents fake property names. If MDN has it, you can type it.

Open `index.html` in a browser — no build step, no install.

---

## Quick start

1. Open `index.html` (double-click or any local server).
2. Edit `main.ytea` (`#UI//`) and `logic.ytea` (`#Y//`).
3. Press **Compile** (`Ctrl/Cmd+S`) or **Run** (`Ctrl/Cmd+Enter`).
4. Export a single `*.html` file when you are happy.

### Tiny example

**main.ytea**

```ytea
#UI//
div(id="app")
  .min-height(100vh)
  .display(flex)
  .align-items(center)
  .justify-content(center)
  .background(#0c100e)
  .color(#f3faf5)

  button(id="go") "Click me"
    .padding(12px 18px)
    .border-radius(8px)
    .cursor(pointer)
```

**logic.ytea**

```ytea
#Y//
var n = 0

on click @go
  n += 1
  set text of @go to "Clicked " + n
```

---

## Mental model

| File header | Role | Compiles to |
|-------------|------|-------------|
| `#UI//` | Structure + CSS | HTML + inline styles |
| `#Y//` | Behavior | JavaScript |

- Indentation = nesting (UI children, Y blocks).
- `.property(value)` = real CSS (`background`, `display`, `align-items`, …).
- `@myId` = `document.getElementById('myId')`.
- Comments: `// like this`.

---

## Docs

| Doc | What’s inside |
|-----|----------------|
| [docs/ui-language.md](docs/ui-language.md) | `#UI//` tags, attributes, CSS modifiers, centering |
| [docs/y-language.md](docs/y-language.md) | Full `#Y//` reference (events, loops, helpers) |
| [docs/language-catalog.md](docs/language-catalog.md) | Live `#Y//` compiler and autocomplete reference in the app |
| [docs/examples.md](docs/examples.md) | Copy-paste patterns |
| [docs/compiler.md](docs/compiler.md) | How compile / preview / export work |
| [docs/cheatsheet.md](docs/cheatsheet.md) | One-page cheat sheet |

In the app, open **`?`** to read this README, then click **Docs** for the language reference pages.

---

## Centering (common gotcha)

This does **not** center content:

```ytea
div(id="root")
  .align-items(center)
  h1 "test"
```

`align-items` only works on a **flex** or **grid** container. The compiler correctly emits `align-items: center;` — CSS simply ignores it without `display: flex` / `grid`.

Do this instead:

```ytea
div(id="root")
  .min-height(100vh)
  .display(flex)
  .flex-direction(column)
  .align-items(center)
  .justify-content(center)
  h1 "test"
```

- `align-items` → cross axis (row → vertical, column → horizontal)
- `justify-content` → main axis
- `min-height(100vh)` → give the box the full viewport so centering is visible

Not a compiler bug — same rule as plain CSS.

---

## Editor shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + S` | Compile |
| `Ctrl/Cmd + Enter` | Run preview popup |
| `Tab` / `Enter` | Accept autocomplete |
| `↑` `↓` | Move in autocomplete |
| `Ctrl/Cmd + Space` | Open autocomplete |
| `Esc` | Close autocomplete |
| `Tab` (no menu) | Insert 2 spaces |
| `Enter` | New line + smart indent |

Autocomplete loads HTML tags + CSS properties from official catalogs (MDN data / html-tags), with an offline fallback.

---

## Project layout

```
ytea/
├── index.html      # App shell
├── app.js          # Editor, autocomplete, compilers
├── style.css       # App UI
├── README.md
└── docs/           # Language docs
```

Workspaces and files are stored in the browser (`localStorage`). Export writes a standalone HTML file.

### Git CLI

Open the Git icon in the activity bar to use the dedicated terminal. Git is implemented in-browser with `isomorphic-git`; each workspace's working tree and `.git` directory live separately in IndexedDB through LightningFS. Source files and assets are synchronized with the workspace, while Git metadata never enters `ytea_pure_workspaces_v4`. Use `help` for the full command list, `clear` to clear the terminal, and Up/Down to recall commands.

```text
git init
git config user.name "Your Name"
git config user.email "you@example.com"
git config github.token <PAT>
git proxy set https://your-worker.example.workers.dev
git remote add origin https://github.com/owner/repo.git
git add .
git commit -m "Initial commit"
git push origin main
```

For a non-fast-forward push, add `--force`, for example `git push --force origin main` or `git push origin main --force`. Force-pushing rewrites the remote branch history, so use it only when that is intended.

Supported commands: `git init`, `git clone <url>`, `git status`, `git add <file|.>`, `git commit -m "<message>"`, `git log`, `git branch [-l|--list]`, `git branch --show-current`, `git branch <name>`, `git branch -d <name>`, `git checkout <branch>`, `git checkout -b <branch>`, `git diff`, `git reset --hard`, `git remote add <name> <url>`, `git remote -v`, `git push [--force] [remote] [branch]`, `git pull [remote] [branch]`, `git proxy [set <url>|reset]`, and `git config http.proxy [url]`. `git proxy` and `git config http.proxy` show the active proxy; the default is `https://isomorphic-git.org`. Git identity and the PAT are configured with `git config user.name`, `git config user.email`, and `git config github.token`; identity can be read back with `git config user.name` or `git config user.email`, while token readback is redacted. Clear the PAT with `git config --unset github.token`.

The PAT, identity, and proxy URL are stored in browser `localStorage` under `ytea_git_config`, separate from workspace data; anyone with access to this browser profile can read them. Before a Git operation replaces workspace contents, ytea saves a timestamped recovery snapshot under `ytea_pure_workspaces_v4_backup`. Remote HTTP requests use the configured proxy.

---

## Philosophy

1. **Real names** — `background`, not `bg`. `textContent`, not a made-up API.
2. **Readable shape** — indent instead of braces where it helps; still JS underneath.
3. **Escape hatch** — any normal JavaScript still works in `#Y//`.
4. **One HTML out** — compile merges all `#UI//` + `#Y//` files into one page.

---

## License

Use freely for learning and building.
