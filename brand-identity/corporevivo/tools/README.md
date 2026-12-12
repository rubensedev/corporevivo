# tools

Utility scripts for the CorporeVivo brand work folder.

## apply_watercolour.py

Re-applies the S19 ground rules to set A after any future `brand.py build` / `brand.py kit`.
Version selection reads each folder's `logo/build/manifest.json` record (mode, ground colour,
`one_color`, render size) against the set palette — not file names:

- light / white / paper ground, full colour → the untouched watercolour
  (`source/corporevivo_pictograma.svg`, path data and fills byte-identical) in exactly the box
  the one-ink figure occupies (`full-color`, `on-light-background`, `symbol-only`, plus the
  light construction masters `master-symbol`, `master-primary`, `master-lockup-horizontal`)
- orange / ochre ground (primary `#EF7C13`, accent `#F9B217`) → one-ink black, unchanged
- brand dark ground → one-ink white, unchanged; one-colour / stamp versions → unchanged one-ink
- favicon / app-icon family (manifest render sizes 16/32/48/512) → white tile with the
  watercolour figure, plus transparent-background variants `favicon-N-transparent.svg/.png`
  (owner decision; the white tile is the default because a transparent favicon loses the black
  brush arcs on dark browser tabs). Manifest entries updated to match.
- one-colour HTML marks (kit cover, "One colour" tile, ink tile, applications mocks) are
  wrapped in the skill's own `force-mono` mechanism so the watercolour renders one-ink there
- kit page 05: paper-tile ratio shown as the watercolour's measured 2.78:1, plus the caveat
  note (orange 2.78:1 / ochre 1.84:1 on white — owner's kept mark, accepted, not fixed)

Then it re-rasterizes the patched PNGs with the pipeline's own rasterizer, regenerates
`.cache/kit-A.html`, and re-renders the kit pages + PDF and `board.png` (+ `review.png`).

```bash
# with the skill venv python:
C:\Users\ruben\AppData\Local\gentle-shell\install\state\brand-identity\venv\Scripts\python.exe tools/apply_watercolour.py
# files only (no page/board re-render):
... tools/apply_watercolour.py --skip-renders
# alignment check only, changes nothing:
... tools/apply_watercolour.py --check
```
