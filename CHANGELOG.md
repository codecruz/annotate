# Changelog

All notable changes to annotate. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/). Installed plugins pick up a new
version with `/plugin update`.

## [0.4.0] - 2026-12-02

### Added

- **Contrast while you pick.** The element under the pointer shows its text
  contrast: the two colours, the ratio and whether it passes WCAG AA or AAA.
  The note dialog shows it too, and the note stores it as `contrast`.
- **The inspector**, a side panel like a framework's debug toolbar. Closed,
  it is a strip at the edge with three counters (notes, contrast failures,
  colours); `Alt+I` or a counter opens it. Four tabs:
  - **Element**: selector, size, font, text, background and border colours
    with the CSS variable each one matches, margin, padding and contrast,
    live while you pick.
  - **Page**: texts by contrast level and the pairs of colours that fail AA,
    each with the nearest colour that would pass. **Make contrast notes**
    leaves one note per failing pair (`"kind": "contrast"`).
  - **Palette**: every colour painted on the page, most used first, with its
    tokens. Colours too close to tell apart are grouped, with **Note to
    unify** (`"kind": "palette"`); **Note: propose a palette** asks Claude
    for a coherent palette built from this one (`"kind": "palette-proposal"`).
  - **Notes**: the list of notes, moved here from the bar.
- **Dock**: docked (the default), the page narrows to make room for the
  inspector instead of being covered; undocked, it floats over the page. On
  narrow screens the inspector opens as a sheet at the bottom.
- The skill tells Claude how to carry out contrast and palette notes: fix
  the colour where it is defined, prefer a palette colour that passes, and
  show a palette proposal to the user before applying it.

### Changed

- **Notes** opens the inspector on the list of notes instead of a panel
  above the bar.
- The overlay is served together with the colour maths (`color.js`), as one
  script.
- New screenshots in the READMEs, in English and Spanish, and two new cards
  on the website.

## [0.3.1] - 2026-11-19

### Fixed

- `Ctrl+Enter` no longer presses **Annotate** after saving a note, which
  left the page in picking mode.

## [0.3.0] - 2026-11-18

### Added

- **Send to Claude** on the page tells the waiting assistant to start on the
  notes, without going back to the chat. `wait.mjs` waits for it in the
  background; a press with nobody waiting is kept for the next wait. The
  signal is accepted only from pages the proxy serves.
- Website: light and dark theme switch, a fuller sample page in the demo and
  stronger contrast.

## [0.2.0] - 2026-11-18

### Added

- `--open` opens the page in the default browser and brings it to the
  foreground. The skill starts the proxy with it.

## [0.1.0] - 2026-11-18

### Added

- The plugin: a local proxy that adds an annotation layer to the site you
  serve on localhost and saves the notes to `.annotations.json`, and a skill
  that carries them out.
- Picking with mouse, touch or keyboard, page notes, **Widen to the
  container**, numbered pins and a notes list across pages. Works with a
  screen reader; English and Spanish.
- `/annotate:start`, `/annotate:apply` and `/annotate:stop`.
- **Copy notes as text**: the notes as a Markdown brief for any assistant.
- Website, README in English and Spanish, and CI on Linux, macOS and Windows.

### Fixed

- Notes are accepted only from pages the proxy serves.
- Pins no longer cover the start of the element's text.
- Node 20 is required, where localhost resolves on both IPv4 and IPv6.

[0.4.0]: https://github.com/codecruz/annotate/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/codecruz/annotate/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/codecruz/annotate/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/codecruz/annotate/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/codecruz/annotate/releases/tag/v0.1.0
