#!/usr/bin/env python
"""Re-apply the S19 watercolour substitution to set A's deliverables.

The brand-identity skill cannot build the 1508-path watercolour pictogram (pathops boolean
unions crash), so every generated set A logo render uses the one-ink figure. This script
re-applies the owner's ground rules after any future `brand.py build` / `brand.py kit`:

  light / white / paper ground, full colour   -> untouched watercolour
      (source/corporevivo_pictograma.svg, path data and colours byte-identical) in exactly
      the box the one-ink figure occupies: full-color, on-light-background, symbol-only,
      master-symbol, master-primary, master-lockup-horizontal (sets/A/logo/build and kit/A/logo)
  orange / ochre ground (primary #EF7C13, accent #F9B217) -> one-ink black, unchanged
  brand dark ground -> one-ink white, unchanged
  one-colour / stamp versions -> unchanged one-ink
  favicons 16/32/48 + app icon 512 (owner decision) -> white tile with the watercolour
      figure, plus transparent-background favicon variants (favicon-N-transparent.svg/.png);
      the white tile is the default because a transparent favicon loses the black brush
      arcs on dark browser tabs

Selection is driven by each version's own manifest record (mode, ground colour, one_colour,
render size) against the set palette - not by file names. HTML marks that must render one
colour (kit cover, page-04 "One colour" tile) are wrapped in the skill's own force-mono
mechanism, and the page-04 favicon chips become white tiles with the watercolour.

Also re-renders: the six light-ground PNGs (pipeline rasterizer), kit pages + PDF,
board.png (+ review.png). Run:

  python tools/apply_watercolour.py            (substitution + PNGs + HTML + re-renders)
  python tools/apply_watercolour.py --skip-renders
  python tools/apply_watercolour.py --check    (alignment check only, changes nothing)
"""

import argparse
import json
import os
import re
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)                      # brand-identity/corporevivo
REPO = os.path.dirname(os.path.dirname(WORK))     # repository root


def _skill_scripts():
    """The brand-identity skill's scripts directory (its modules import each other)."""
    cand = os.environ.get("BRAND_IDENTITY_SKILL")
    roots = [cand] if cand else []
    d = REPO
    for _ in range(4):
        roots.append(os.path.join(d, ".agents", "skills", "brand-identity", "scripts"))
        d = os.path.dirname(d)
    for r in roots:
        if r and os.path.isdir(r):
            return r
    raise SystemExit("brand-identity skill scripts not found; set BRAND_IDENTITY_SKILL")


SKILL = _skill_scripts()
sys.path.insert(0, SKILL)
sys.path.insert(0, HERE)

SRC_WC = os.path.join(WORK, "source", "corporevivo_pictograma.svg")
SRC_ONE = os.path.join(WORK, "source", "corporevivo_pictograma_one-ink.svg")

PATCH_DIRS = [
    os.path.join(WORK, "sets", "A", "logo", "build"),
    os.path.join(WORK, "kit", "A", "logo"),
]
# light-ground construction masters (not manifest versions): the symbol-bearing masters carry
# the watercolour, the wordmark master stays as built
WC_MASTERS = ("master-symbol.svg", "master-primary.svg", "master-lockup-horizontal.svg")
# the favicon / app-icon family, identified by render size (the small device versions)
DEVICE_SIZES = (16, 32, 48, 512)

WC_MARK = 'data-watercolour="source/corporevivo_pictograma.svg"'


# ----------------------------------------------------------------------------- bbox (stdlib only)
_NUM = re.compile(r"[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?")


def _roots(a, b, c):
    """Real roots of ax^2+bx+c inside (0,1)."""
    if abs(a) < 1e-12:
        if abs(b) < 1e-12:
            return []
        t = -c / b
        return [t] if 0 < t < 1 else []
    d = b * b - 4 * a * c
    if d < 0:
        return []
    s = d ** 0.5
    return [t for t in ((-b - s) / (2 * a), (-b + s) / (2 * a)) if 0 < t < 1]


def _cubic_extrema(p0, p1, p2, p3):
    xs, ys = [], []
    for i, out in enumerate((xs, ys)):
        a = -p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]
        b = 3 * p0[i] - 6 * p1[i] + 3 * p2[i]
        c = -3 * p0[i] + 3 * p1[i]
        for t in [0, 1] + _roots(3 * a, 2 * b, c):
            if 0 <= t <= 1:
                mt = 1 - t
                out.append(mt ** 3 * p0[i] + 3 * mt ** 2 * t * p1[i] + 3 * mt * t ** 2 * p2[i] + t ** 3 * p3[i])
    return xs, ys


def _quad_extrema(p0, p1, p2):
    xs, ys = [], []
    for i, out in enumerate((xs, ys)):
        a = p0[i] - 2 * p1[i] + p2[i]
        b = -2 * p0[i] + 2 * p1[i]
        c = p0[i]
        for t in [0, 1] + _roots(a, b, c):
            if 0 <= t <= 1:
                mt = 1 - t
                out.append(mt ** 2 * p0[i] + 2 * mt * t * p1[i] + t ** 2 * p2[i])
    return xs, ys


def path_bbox(d):
    """Exact bounding box (x0, y0, x1, y1) of an SVG path's geometry (filled or not)."""
    tokens = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|" + _NUM.pattern, d)
    i, cx, cy, sx, sy = 0, 0.0, 0.0, 0.0, 0.0
    xs, ys = [], []
    cmd = None

    def take(n):
        nonlocal i
        vals = [float(tokens[i + k]) for k in range(n)]
        i += n
        return vals

    while i < len(tokens):
        t = tokens[i]
        if re.match(r"[A-Za-z]", t):
            cmd = t
            i += 1
            if cmd in "Zz":
                xs += [sx, cx]
                ys += [sy, cy]
                cx, cy = sx, sy
            continue
        if cmd == "M":
            x, y = take(2); cx, cy = x, y; sx, sy = x, y; cmd = "L"; xs += [x]; ys += [y]
        elif cmd == "m":
            x, y = take(2); cx += x; cy += y; sx, sy = cx, cy; cmd = "l"; xs += [cx]; ys += [cy]
        elif cmd == "L":
            x, y = take(2); xs += [cx, x]; ys += [cy, y]; cx, cy = x, y
        elif cmd == "l":
            x, y = take(2); xs += [cx, cx + x]; ys += [cy, cy + y]; cx += x; cy += y
        elif cmd == "H":
            x = take(1)[0]; xs += [cx, x]; cx = x
        elif cmd == "h":
            x = take(1)[0]; xs += [cx, cx + x]; cx += x
        elif cmd == "V":
            y = take(1)[0]; ys += [cy, y]; cy = y
        elif cmd == "v":
            y = take(1)[0]; ys += [cy, cy + y]; cy += y
        elif cmd == "C":
            p = take(6); ex, ey = _cubic_extrema((cx, cy), (p[0], p[1]), (p[2], p[3]), (p[4], p[5]))
            xs += ex; ys += ey; cx, cy = p[4], p[5]
        elif cmd == "c":
            p = take(6); pts = [(cx + p[k], cy + p[k + 1]) for k in (0, 2, 4)]
            ex, ey = _cubic_extrema((cx, cy), pts[0], pts[1], pts[2])
            xs += ex; ys += ey; cx, cy = pts[2]
        elif cmd in "Ss":
            p = take(4); ex, ey = _cubic_extrema((cx, cy), (cx, cy), (p[0], p[1]), (p[2], p[3]))
            xs += ex; ys += ey; cx, cy = p[2], p[3]
        elif cmd == "Q":
            p = take(4); ex, ey = _quad_extrema((cx, cy), (p[0], p[1]), (p[2], p[3]))
            xs += ex; ys += ey; cx, cy = p[2], p[3]
        elif cmd == "q":
            p = take(4); ex, ey = _quad_extrema((cx, cy), (cx + p[0], cy + p[1]), (cx + p[2], cy + p[3]))
            xs += ex; ys += ey; cx += p[2]; cy += p[3]
        elif cmd in "Tt":
            p = take(2); ex, ey = _quad_extrema((cx, cy), (cx, cy), (p[0], p[1]))
            xs += ex; ys += ey; cx, cy = p
        elif cmd in "Aa":
            vals = take(7)  # endpoints only: no arcs occur in these sources
            xs += [cx, vals[5]]; ys += [cy, vals[6]]
            cx, cy = vals[5], vals[6]
        else:
            raise ValueError(f"unhandled path token {t!r}")
    if not xs:
        return None
    return (min(xs), min(ys), max(xs), max(ys))


def ds_of(text):
    return re.findall(r'\bd="([^"]+)"', text)


def bbox_of(ds):
    bb = [b for b in (path_bbox(d) for d in ds) if b]
    if not bb:
        raise ValueError("no path geometry")
    return (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb))


def split_subpaths(d):
    """[(start_x, subpath_d)] split at every M/m."""
    starts = [m.start() for m in re.finditer(r"[Mm]", d)]
    out = []
    for a, b in zip(starts, starts[1:] + [len(d)]):
        s = d[a:b]
        m = re.match(r"[Mm]\s*(" + _NUM.pattern + r")[\s,]+(" + _NUM.pattern + r")", s)
        out.append((float(m.group(1)), s))
    return out


# ----------------------------------------------------------------------------- geometry discovery
def symbol_geometry(svg_text):
    """Locate the one-ink figure in a generated logo SVG.
    Returns (kind, match, symbol_ds, replacement_fn) where kind is
    'g-symbol' | 'path-merged' | 'path-only' and replacement_fn(wc_group) -> new svg text."""
    g = re.search(r'<g id="symbol">(?:(?!</g>).)*</g>', svg_text, re.S)
    if g and "kept-" in g.group(0):
        inner = g.group(0)[len('<g id="symbol">'):-len("</g>")]

        def repl_g(wc):
            return svg_text[:g.start()] + '<g id="symbol">' + wc + "</g>" + svg_text[g.end():]
        return "g-symbol", g, ds_of(inner), repl_g

    pm = re.search(r'<path\b[^>]*data-parts="([^"]*)"[^>]*\bd="([^"]+)"[^>]*/?>', svg_text, re.S)
    if not pm or "kept-" not in pm.group(1):
        raise ValueError("no kept-figure geometry found")
    parts_attr, d = pm.group(1), pm.group(2)
    if "wordmark" in parts_attr:
        subs = split_subpaths(d)
        keeps = [s for x, s in subs if x < 0]
        words = [s for x, s in subs if x >= 0]
        if not keeps or not words:
            raise ValueError("merged path split failed (no symbol or no wordmark subpaths)")
        new_d = " ".join(words)
        new_path = svg_text[pm.start():pm.end()].replace(f'd="{d}"', f'd="{new_d}"', 1)

        def repl_m(wc):
            return svg_text[:pm.start()] + wc + new_path + svg_text[pm.end():]
        return "path-merged", pm, keeps, repl_m

    def repl_p(wc):
        return svg_text[:pm.start()] + wc + svg_text[pm.end():]
    return "path-only", pm, [d], repl_p


# ----------------------------------------------------------------------------- ground rules
def _same_hex(a, b, colorlib, tol=0.03):
    try:
        return colorlib.delta_e_ok(a, b) <= tol
    except Exception:
        return a.lower() == b.lower()


def rule_for_version(name, ver, palette, colorlib):
    """S19 rule by ground colour and the version's own manifest record.
    Returns 'watercolour' | 'one-ink' | 'white-tile'."""
    mode = ver.get("mode") or "light"
    ground = ver.get("ground")
    one = bool(ver.get("one_color"))
    w, h = ver.get("size") or (0, 0)
    device = max(w, h) in DEVICE_SIZES
    modes = palette.get("modes") or {}
    lt, dk = modes.get("light") or {}, modes.get("dark") or {}
    if device and not (one and max(w, h) != 512):
        # favicon / app-icon family (render sizes 16/32/48/512): owner decision - white tile
        # with the watercolour, superseding the build's primary-orange tile / one-colour paint
        return "white-tile"
    if one:
        return "one-ink"                       # one-colour / stamp versions: unchanged one-ink
    if ground:
        if _same_hex(ground, lt.get("primary") or "#ef7c13", colorlib) or \
                _same_hex(ground, lt.get("accent") or "#f9b217", colorlib):
            return "one-ink"                    # orange / ochre: black always
        if _same_hex(ground, dk.get("background") or "#160d08", colorlib):
            return "one-ink"                    # brand dark ground: white one-ink
        return "watercolour"                    # white / light ground, full colour
    if mode == "dark":
        return "one-ink"                        # dark mode: white one-ink
    return "watercolour"                        # transparent light full colour


# ----------------------------------------------------------------------------- transforms
def map_transform(src_box, dst_box):
    sx = (dst_box[2] - dst_box[0]) / (src_box[2] - src_box[0])
    sy = (dst_box[3] - dst_box[1]) / (src_box[3] - src_box[1])
    return (sx, sy, dst_box[0] - sx * src_box[0], dst_box[1] - sy * src_box[1])


def wc_group(transform, paths, fit=False):
    sx, sy, tx, ty = transform
    note = ' data-fit="watercolour bbox fitted to the one-ink figure box"' if fit else ""
    return (f'<g id="symbol" {WC_MARK}{note} '
            f'transform="matrix({sx:.10g},0,0,{sy:.10g},{tx:.10g},{ty:.10g})">'
            + "".join(paths) + "</g>")


# ----------------------------------------------------------------------------- actions
def load_watercolour():
    text = open(SRC_WC, encoding="utf-8").read()
    body = text[text.index(">", text.index("<svg")) + 1:].rsplit("</svg>", 1)[0]
    paths = re.findall(r"<path\b[^>]*/>", body, re.S)
    if not paths:
        raise SystemExit("no path elements found in the watercolour source")
    missing = [p for p in paths if 'fill="' not in p]
    if missing:
        raise SystemExit(f"{len(missing)} watercolour paths have no fill attribute")
    return paths


def patch_svg_file(path, transform, wc_paths, shared):
    """Replace the one-ink figure with the watercolour group in a full-colour light-ground SVG."""
    text = open(path, encoding="utf-8").read()
    if WC_MARK in text:
        print(f"  {os.path.relpath(path, WORK)}: already carries the watercolour, skipped")
        return None
    kind, _m, sym_ds, repl = symbol_geometry(text)
    box = bbox_of(sym_ds)
    new = repl(wc_group(transform, wc_paths))
    _write(path, new)
    print(f"  {os.path.relpath(path, WORK)}: {kind} -> watercolour "
          f"(box {box[0]:.3f},{box[1]:.3f}..{box[2]:.3f},{box[3]:.3f})")
    return (path, box)


def rebuild_device(path, transform, wc_paths, white_tile):
    """Favicon / app icon: the one-ink figure -> the watercolour; white full-viewBox tile when
    `white_tile` (else the file stays transparent)."""
    text = open(path, encoding="utf-8").read()
    if WC_MARK in text:
        print(f"  {os.path.relpath(path, WORK)}: already carries the watercolour, skipped")
        return None
    pm = re.search(r'<path\b[^>]*data-parts="kept-[^>]*\bd="([^"]+)"[^>]*/>', text, re.S)
    if not pm:
        raise ValueError(f"no kept figure in device file {path}")
    old_path_el = pm.group(0)
    wc = wc_group(transform, wc_paths)
    new = text.replace(old_path_el, wc, 1)
    if white_tile:
        vb = re.search(r'viewBox="([^"]+)"', new).group(1)
        vx, vy, vw, vh = (float(v) for v in re.split(r"[\s,]+", vb))
        rect = (f'<rect id="ground" x="{vx:g}" y="{vy:g}" width="{vw:g}" height="{vh:g}" '
                f'fill="#ffffff"/>')
        new = re.sub(r'(<svg\b[^>]*>)', r"\1" + rect, new, count=1)
    _write(path, new)
    kind = "white tile + watercolour" if white_tile else "transparent + watercolour"
    print(f"  {os.path.relpath(path, WORK)}: {kind}")
    return path


def _write(path, text):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    os.replace(tmp, path)


def rerender_png(svg_path, logolib, palette, ground_override=None):
    """Re-rasterize one patched SVG's PNG with the pipeline's own rasterizer."""
    name = os.path.splitext(os.path.basename(svg_path))[0]
    man_path = os.path.join(os.path.dirname(svg_path), "manifest.json")
    man = json.load(open(man_path, encoding="utf-8"))
    ver = (man.get("versions") or {}).get(name)
    if not ver:
        raise SystemExit(f"manifest has no version {name} for {svg_path}")
    w, h = ver["size"]
    text = open(svg_path, encoding="utf-8").read()
    vb, attrs, parts = logolib.parse_parts(text)
    mode = attrs.get("data-mode") or "light"
    m = (palette.get("modes") or {}).get(mode) or {}
    fills = []
    for el in re.finditer(r"<path\b[^>]*>", text):
        tag = el.group(0)
        if 'id="ground"' in tag:
            continue
        f = re.search(r'\bfill="([^"]+)"', tag)
        if f:
            fills.append(f.group(1))
        else:
            r = re.search(r'data-color="([^"]+)"', tag)
            fills.append(m.get(r.group(1)) if r else None)
    if ground_override is not None:
        ground = ground_override
    else:
        ground_rect = re.search(r'<rect\b[^>]*id="ground"[^>]*fill="([^"]+)"', text)
        ground = ground_rect.group(1) if ground_rect else None
    if len(fills) != len(parts):
        raise SystemExit(f"fill/geometry count mismatch in {svg_path}: {len(fills)} vs {len(parts)}")
    layers = [(p, c) for (_r, _i, p), c in zip(parts, fills) if c]
    samples = 8 if max(w, h) <= 64 else 4
    t0 = time.time()
    rgba = logolib.rasterize(layers, w, h, vb, ground, samples=samples)
    png_path = os.path.splitext(svg_path)[0] + ".png"
    logolib.write_png(png_path, w, h, rgba)
    print(f"  {os.path.relpath(png_path, WORK)}: rasterized {w}x{h} samples={samples} "
          f"ground={ground} in {time.time()-t0:.1f}s")


def update_manifest(dirpath, rebuilt):
    """Record the device rebuilds in the folder's manifest.json."""
    man_path = os.path.join(dirpath, "manifest.json")
    man = json.load(open(man_path, encoding="utf-8"))
    changed = False
    for name, ver in (man.get("versions") or {}).items():
        if name in rebuilt["tile"] and ver.get("ground") != "#ffffff":
            ver["ground"] = "#ffffff"
            ver["watercolour"] = True
            changed = True
    for name in rebuilt["transparent"]:
        if name not in (man.get("versions") or {}):
            base = name.replace("-transparent", "")
            bv = man["versions"].get(base)
            if not bv:
                continue
            man["versions"][name] = dict(bv, svg=f"{name}.svg", png=f"{name}.png",
                                         ground=None, watercolour=True)
            changed = True
    if changed:
        _write(man_path, json.dumps(man, indent=2) + "\n")
        print(f"  {os.path.relpath(man_path, WORK)}: device versions updated "
              f"(white tile, transparent variants)")


# ----------------------------------------------------------------------------- kit HTML
def force_mono_marks(html):
    """Wrap every one-colour mark (data-one-colour) whose inline SVG carries the watercolour
    in the skill's force-mono span, so the watercolour renders in the mark's own mono ink."""
    count = 0
    out = []
    pos = 0
    for m in re.finditer(r'<div class="mk"[^>]*data-one-colour[^>]*>', html):
        div_end = html.find("</div>", m.end())
        svg_start = html.find("<svg", m.end())
        if svg_start == -1 or svg_start > div_end:
            continue
        if '<span class="force-mono"' in html[m.end():svg_start]:
            continue  # the skill already wrapped this mark (its SVG has no data-color left)
        svg_end = html.find("</svg>", svg_start)
        seg = html[svg_start:svg_end]
        if WC_MARK not in seg:
            continue
        fill = re.search(r'\bfill="([^"]+)"', html[svg_start:svg_start + 400])
        mono = fill.group(1) if fill else "#160d08"
        out.append(html[pos:svg_start])
        out.append(f'<span class="force-mono" style="--mono:{mono}">')
        out.append(html[svg_start:svg_end + len("</svg>")])
        out.append("</span>")
        pos = svg_end + len("</svg>")
        count += 1
    out.append(html[pos:])
    return "".join(out), count


def patch_kit_html(html_path, symbol_svg_text):
    """Kit HTML: force-mono for one-colour marks; white favicon chips with the watercolour;
    the favicon caption note."""
    text = open(html_path, encoding="utf-8").read()
    changed = []
    text, n = force_mono_marks(text)
    if n:
        changed.append(f"force-mono on {n} one-colour mark(s)")
    # favicon chips: white tiles + the watercolour symbol at each chip's own size
    def chip(m):
        wpx = float(m.group(1))
        s = wpx / 1.6
        svg = re.sub(r"^<svg\b", '<svg class="logo-svg" aria-hidden="true" focusable="false"', symbol_svg_text, count=1)
        svg = re.sub(r"<svg\b([^>]*?)>", lambda mm: mm.group(0)[:-1] + f' style="height:{s:g}px;width:auto">', svg, count=1)
        return (f'<div style="width:{m.group(1)}px;height:{m.group(2)}px;background:#ffffff;'
                f'border-radius:{m.group(3)}px;display:flex;align-items:center;justify-content:center;'
                f'margin:0 8px">{svg}</div>')
    chips = re.findall(r'<div style="width:([\d.]+)px;height:([\d.]+)px;background:#ef7c13;'
                       r'border-radius:([\d.]+)px;display:flex;align-items:center;justify-content:center;'
                       r'margin:0 8px">.*?</div>', text, re.S)
    if chips:
        text = re.sub(r'<div style="width:([\d.]+)px;height:([\d.]+)px;background:#ef7c13;'
                      r'border-radius:([\d.]+)px;display:flex;align-items:center;justify-content:center;'
                      r'margin:0 8px">.*?</div>', chip, text, flags=re.S)
        changed.append(f"{len(chips)} favicon chip(s) -> white tile + watercolour")
    # caption note
    note = ("The watercolour symbol on a white tile at 48, 32 and 16 px; transparent variants "
            "ship alongside (favicon-16/32/48-transparent.svg). The white tile is the default: "
            "on a transparent favicon the black brush arcs vanish on dark browser tabs.")
    m = re.search(r"(<h3>Favicon</h3><p>)([^<]*)(</p>)", text)
    if m and m.group(2) != note:
        text = text[:m.start(2)] + note + text[m.end(2):]
        changed.append("favicon caption note")
    # page 05: the paper tile's ratio must describe the watercolour (weakest part 2.78:1 on white;
    # the generated label quotes the one-ink text ink only), plus the measured caveat
    m = re.search(r"Paper[^<]*?full colour[^<]*?([0-9.]+):1", text)
    if m and m.group(1) != "2.78":
        text = text[:m.start(1)] + "2.78" + text[m.end(1):]
        changed.append("paper-tile ratio -> 2.78:1 (watercolour)")
    caveat = ("<p class=\"p\" style=\"font-size:12px;margin-top:10px;max-width:900px\">"
              "Note: the watercolour's own orange (#EF7C13) and ochre (#F9B217) sit at 2.78:1 and "
              "1.84:1 on white, below the 3:1 logo rule. This is the owner's kept mark, accepted, "
              "not fixed.</p>")
    if caveat not in text:
        i = text.find('class="onc"')
        if i != -1:
            # walk to the .onc container's own closing tag (the grid holds four .sq tiles)
            j = text.rindex("<div", 0, i)
            depth = 0
            k = j
            while k < len(text):
                nxt, end = text.find("<div", k + 1), text.find("</div>", k + 1)
                if end == -1:
                    break
                if nxt != -1 and nxt < end:
                    depth += 1
                    k = nxt
                else:
                    if depth == 0:
                        end4 = end + len("</div>")
                        text = text[:end4] + caveat + text[end4:]
                        changed.append("on-colour caveat note")
                        break
                    depth -= 1
                    k = end
    if changed:
        _write(html_path, text)
    return changed


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--check", action="store_true", help="alignment check only, change nothing")
    ap.add_argument("--skip-renders", action="store_true", help="patch files only; no page/board re-render")
    args = ap.parse_args()

    one, wc, shared = alignment_check()
    if args.check:
        return
    wc_paths = load_watercolour()
    print(f"watercolour: {len(wc_paths)} path elements loaded verbatim from source")

    import colorlib
    import logolib
    palette = colorlib.load_palette(os.path.join(WORK, "sets", "A", "palette.json"))
    sym_box = (7.855231, 3.004, 92.151, 96.886127)  # the figure box in the 100-unit symbol grid
    transform = map_transform(one, sym_box) if shared else map_transform(wc, sym_box)

    print("== applying the S19 ground rules (from each manifest record)")
    png_jobs = []
    for base in PATCH_DIRS:
        man = json.load(open(os.path.join(base, "manifest.json"), encoding="utf-8"))
        rebuilt = {"tile": set(), "transparent": set()}
        for name, ver in (man.get("versions") or {}).items():
            if name.endswith("-transparent"):
                continue  # maintained alongside their base favicon, never re-processed
            rule = rule_for_version(name, ver, palette, colorlib)
            svg = os.path.join(base, f"{name}.svg")
            if rule == "one-ink":
                continue
            if rule == "watercolour":
                r = patch_svg_file(svg, transform, wc_paths, shared)
                if r:
                    png_jobs.append((svg, None))
            else:  # white-tile: favicons + app icon
                is_favicon = max(ver.get("size") or (0,)) in (16, 32, 48)
                r = rebuild_device(svg, transform, wc_paths, white_tile=True)
                if r:
                    png_jobs.append((r, "#ffffff"))
                rebuilt["tile"].add(name)
                if is_favicon:  # transparent variant alongside: the white-tile file minus its tile
                    tsvg = os.path.join(base, f"{name}-transparent.svg")
                    if not os.path.isfile(tsvg) or WC_MARK not in open(tsvg, encoding="utf-8").read():
                        ttext = re.sub(r'<rect\b[^>]*\bid="ground"[^>]*/>', "",
                                       open(svg, encoding="utf-8").read(), count=1)
                        _write(tsvg, ttext)
                        png_jobs.append((tsvg, None))
                        rebuilt["transparent"].add(f"{name}-transparent")
        update_manifest(base, rebuilt)
        for master in WC_MASTERS:
            p = os.path.join(base, master)
            if os.path.isfile(p):
                patch_svg_file(p, transform, wc_paths, shared)

    print("== re-rendering PNGs with the pipeline rasterizer")
    if not png_jobs:
        print("  nothing newly patched: PNGs left as they are")
    else:
        for svg, ground in png_jobs:
            rerender_png(svg, logolib, palette, ground_override=ground)

    import render_png
    import kit_build
    import identity_board

    print("== kit HTML (.cache/kit-A.html)")
    os.makedirs(os.path.join(WORK, ".cache"), exist_ok=True)
    html_path = os.path.join(WORK, ".cache", "kit-A.html")
    k = kit_build.Kit(os.path.join(WORK, "sets", "A"))
    html, n_pages = kit_build.build_html(k, False, os.path.join(WORK, ".cache"), None)
    _write(html_path, html)
    symbol_text = open(os.path.join(WORK, "sets", "A", "logo", "build", "master-symbol.svg"),
                       encoding="utf-8").read()
    changes = patch_kit_html(html_path, symbol_text)
    print(f"  {os.path.relpath(html_path, WORK)}: regenerated from patched build files "
          f"({n_pages} pages); " + ("; ".join(changes) if changes else "no changes needed"))

    if not args.skip_renders:
        print("== re-rendering kit pages + PDF")
        pages_dir = os.path.join(WORK, "kit", "A", "pages")
        pdf = os.path.join(WORK, "kit", "A", "corporevivo-guidelines.pdf")
        res = render_png.render(html_path, pages_dir, kit_build.W, kit_build.H,
                                pdf=pdf, pages=True, probe=True, scale=1.0)
        print(f"  pages: {len(res.get('pages') or [])} PNGs; pdf: {res.get('pdf')}")
        print("== re-rendering board (board.html + board.png)")
        identity_board.render(WORK, redraw_board=True)

    print("== byte check: embedded watercolour vs source")
    ok = byte_check(png_jobs, wc_paths)
    print("  byte check:", "PASS (path data and fill attributes byte-identical to source)"
          if ok else "FAIL")
    if not ok:
        raise SystemExit(1)


def byte_check(png_jobs, wc_paths):
    src_ds = ds_of(open(SRC_WC, encoding="utf-8").read())
    checked = {svg for svg, _g in png_jobs}
    ok = True
    for base in PATCH_DIRS:
        for name in [n for n in os.listdir(base) if n.endswith(".svg")]:
            p = os.path.join(base, name)
            text = open(p, encoding="utf-8").read()
            if WC_MARK not in text:
                continue
            checked.add(p)
            g = re.search(r"<g id=\"symbol\" " + re.escape(WC_MARK) + r".*?</g>", text, re.S)
            if not g:
                print(f"  FAIL: no watercolour group in {p}")
                ok = False
                continue
            emb = re.findall(r"<path\b[^>]*/>", g.group(0), re.S)
            if emb != wc_paths:
                print(f"  FAIL: {os.path.relpath(p, WORK)}: embedded paths differ from source")
                ok = False
    print(f"  files carrying the watercolour: {len(checked)}")
    return ok


def alignment_check():
    one = bbox_of(ds_of(open(SRC_ONE, encoding="utf-8").read()))
    wc = bbox_of(ds_of(open(SRC_WC, encoding="utf-8").read()))
    h = one[3] - one[1]
    edges = [abs(a - b) / h for a, b in zip(one, wc)]
    shared = all(e <= 0.01 for e in edges)
    print(f"alignment: one-ink bbox=({one[0]:.4f}, {one[1]:.4f})..({one[2]:.4f}, {one[3]:.4f}) "
          f"w={one[2]-one[0]:.4f} h={h:.4f}")
    print(f"alignment: watercolour bbox=({wc[0]:.4f}, {wc[1]:.4f})..({wc[2]:.4f}, {wc[3]:.4f}) "
          f"w={wc[2]-wc[0]:.4f} h={wc[3]-wc[1]:.4f}")
    print(f"alignment: edge deltas as fraction of figure height = "
          + ", ".join(f"{e*100:.3f}%" for e in edges)
          + f" -> {'shared coordinate system' if shared else 'NOT shared: fit-to-bbox mode'}")
    return one, wc, shared


if __name__ == "__main__":
    main()
