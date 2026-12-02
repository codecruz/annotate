# annotate

[Website](https://codecruz.github.io/annotate/) · [Changelog](CHANGELOG.md) · [Español](README.es.md)

Point at things on your locally running site, write what you want changed,
and let Claude Code carry out the notes.

`annotate` is a Claude Code plugin. It starts a small local proxy in front of
the site you are already serving, adds an annotation layer to every page and
saves your notes to `.annotations.json` in the project. When you are done,
Claude reads the file and does the work.

## Install

In Claude Code:

```
/plugin marketplace add codecruz/claude-plugins
/plugin install annotate@codecruz
```

Then start a new session, or run `/reload-plugins`.

## How it works

1. Serve your project locally as you always do.
2. Run `/annotate:start`, or just ask ("let me annotate the page").
3. Open the address Claude gives you, press **Annotate**, click an element
   and write the note. Repeat on any page.
4. Press **Send to Claude** on the page, run `/annotate:apply`, or tell
   Claude you are done. It finds the source of
   each marked element, makes the change and removes the note. Pins that
   remain are pending work.

| Command | What it does |
| --- | --- |
| `/annotate:start [url or port]` | Opens a session on your local site. |
| `/annotate:apply` | Carries out the notes and removes the resolved ones. |
| `/annotate:stop` | Closes the session. Open notes are kept. |

## What it looks like

**1. Pick.** Press **Annotate** and point at the element. It is outlined as
you move, with its text contrast underneath.

![Picking the page title, with its contrast under it](docs/assets/shot-pick.png)

**2. Write.** Say what you want in your own words. If the click landed too
deep, **Widen to the container** moves the note up one level. The dialog
shows the element's contrast, which is saved with the note.

![Writing a note on a card text that fails AA](docs/assets/shot-note.png)

**3. Review.** Each note leaves a numbered pin. **Notes** opens the
inspector on the list of notes across pages: it takes you to each one and can
copy them all as text. The same panel shows the element's styles, the page's
contrast and its palette (see [The inspector](#the-inspector)).

![Three pins and the notes list in the inspector](docs/assets/shot-list.png)

**4. Apply.** Claude reads the notes, finds the code behind each element and
makes the change. In a real session on a portfolio site, ten notes left on
the home page were applied in one pass and the file came back empty: no
pins left means nothing is pending.

## The annotation layer

| Control | What it does |
| --- | --- |
| **Annotate** (`Alt+A`) | Starts picking. Click an element, or use the keyboard. |
| Arrow keys, then `Enter` | Walk the page while picking: up to the container, down into it, left and right between siblings. `Enter` picks. |
| **Widen to the container** | Moves the note to the parent element. |
| **Page note** | Leaves a note about the whole page. |
| **Save** (`Ctrl+Enter`) | Saves the note. Notes are written to disk on every change. |
| **Notes** | Opens the inspector on the list of notes, from every page. Edit, delete, or copy them all. |
| The strip at the edge (`Alt+I`) | Opens the [inspector](#the-inspector): notes, contrast failures and colours at a glance. |
| A pin | Reopens its note. |
| **Send to Claude** | Tells Claude to start on the notes, without going back to the chat. |
| **⇄** | Moves the bar to the other corner when it covers something. |
| `Esc` | Cancels, or closes the inspector. |

The layer works with mouse, touch and keyboard, and with a screen reader. It
shows in Spanish when the browser language is Spanish and in English
otherwise. Write the notes in any language.

## The inspector

A panel on the side opposite the bar, like a framework's debug toolbar. When
closed it is a strip at the edge with three counters: notes, contrast
failures and colours on the page. Click one, or press `Alt+I`, to open it on
that tab. On a narrow screen it opens as a sheet at the bottom. It remembers
whether it was open.

**Dock**, in the inspector's header, chooses how it sits. Docked (the
default) the page narrows to make room for it, so nothing is covered;
undocked it floats over the page. Docking adds a margin to the page, so
elements fixed to the window, such as a sticky header, still run under it,
and the page keeps the window's width for its media queries.

| Tab | What it shows |
| --- | --- |
| **Element** | The element you are pointing at, live while you pick: selector, size, font, text, background and border colours (with the CSS variable each one matches), margin, padding and contrast. |
| **Page** | How many texts pass AAA, pass AA or fail, and the failing pairs of colours with the nearest colour that would pass. **View** shows the element; **Make contrast notes** notes them. |
| **Palette** | Every colour painted on the page (text, backgrounds, borders), most used first, with its token. Colours too close to tell apart are grouped: **Note to unify** asks Claude to make them one. **Note: propose a palette** asks Claude for a coherent palette built from this one. |
| **Notes** | Every note, on any page. |

![The Page tab: texts by contrast level and the pairs of colours that fail](docs/assets/shot-inspector.png)

![The Palette tab: a near-identical pair of greys, and the colours in use with their tokens](docs/assets/shot-palette.png)

### Contrast

While you pick, the element's text contrast shows under the outline: the two
colours, the ratio and whether it passes WCAG AA or AAA (4.5:1 for normal
text, 3:1 for large). The note dialog shows it too, and saving stores it in
the note, so Claude knows the colours it is dealing with.

**Make contrast notes**, in the Page tab, leaves a note on each text that
fails AA, with the nearest text colour that would pass. Texts with the same
pair of colours share one note, since they nearly always come from one CSS
rule, and an element that already has a contrast note is not noted twice.
Then send the notes to Claude like any others.

The background is worked out from the element and its ancestors, blending
translucent layers. Text over a background image or gradient cannot be
measured that way: it is counted and left for you to check by eye. Neither
are texts placed over another element by positioning, nor disabled controls,
which WCAG exempts.

## What a note holds

```json
{
  "path": "/pricing",
  "selector": "#main > section > h1",
  "tag": "h1",
  "text": "Fresh bread, every morning",
  "html": "<h1 class=\"title\">Fresh bread, every morning</h1>",
  "viewport": "390x800",
  "theme": "dark",
  "note": "Too big on mobile"
}
```

The page, the element and its text, the window size and the colour theme
travel with the note, so "too big on mobile" arrives with its context. Each
note also has an `id`, the element's `classes` and a `created` date. A note
on text carries its `contrast` (`ratio`, `fg`, `bg`, `level`, `need`), and
the ones **Make contrast notes** leaves are marked `"kind": "contrast"`.
Palette notes are page notes marked `"kind": "palette"` (unify these
colours) or `"palette-proposal"`, with the `colors` they are about.

`.annotations.json` is working data, not source. Keep it out of version
control; Claude adds it to `.git/info/exclude` when it opens a session.

## Other AI tools

The proxy and the layer do not depend on Claude: they are plain Node and a
JSON file. Clone this repository and, with any other assistant:

```
node skills/annotate/server.mjs --proxy http://localhost:<site-port>
```

| Option | Default | Meaning |
| --- | --- | --- |
| `--proxy` | required | The local site to annotate. Only `localhost` is accepted. |
| `--port` | `4400` | Where the annotated copy is served. |
| `--out` | `.annotations.json` | The notes file, relative to the current folder. |
| `--open` | off | Opens the annotated copy in your default browser, in the foreground. |

Annotate, then either point the assistant at the notes file, or open
**Notes** and press **Copy notes as text** to get a Markdown brief you can
paste into any chat. `node skills/annotate/wait.mjs [port]` blocks until
**Send to Claude** is pressed and then prints `apply`: an assistant that
runs background commands can use it as its cue.

## Privacy and safety

- Everything stays on your computer. No accounts, no network calls, no
  analytics.
- The proxy is only reachable from your own computer, at `localhost`
  (`127.0.0.1`), and only forwards to a site that is also on `localhost`.
- Notes and the **Send to Claude** signal are accepted only from the pages
  the proxy serves, so another site open in your browser cannot plant a
  note or start the work.
- Your project files are not changed by the layer: it is added to the pages
  on the fly, only while the session is open.

## Requirements and limits

- Node 20 or later. No dependencies.
- Notes attach to an element or to the whole page, not to free regions or
  text selections.
- WebSockets are not forwarded, so hot reload does not work through the
  proxy: reload the page after a change.
- A strict Content-Security-Policy set in a `<meta>` tag blocks the layer.

## Develop

```
npm test                         # proxy and colour tests, no dependencies
claude --plugin-dir .            # try the plugin from this checkout
```

| Path | What it is |
| --- | --- |
| `skills/annotate/SKILL.md` | What Claude does in a session. |
| `skills/annotate/server.mjs` | The proxy. |
| `skills/annotate/client.js` | The annotation layer. |
| `skills/annotate/color.js` | Contrast maths (WCAG), served with the layer. |
| `commands/` | The three slash commands. |
| `docs/` | The website, published with GitHub Pages. |

## License

MIT
