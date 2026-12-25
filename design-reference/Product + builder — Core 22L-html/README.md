# Product + builder — Core 22L — design reference

This is a design mockup created in a visual design tool, exported as a
standalone page. Treat it as a REFERENCE MOCKUP, not production code:
the markup and inline styles carry the design's precise values — colors,
font sizes, spacing, radii, shadows, layout — which an implementation
should replicate faithfully in its own components and styling system
rather than copy wholesale.

## Contents

- `Product.dc.html` — the artboard (a Design Component: an `<x-dc>`
  template + a small logic class). The values to replicate live in its
  inline `style="…"` attributes and the `<helmet><style>` block.
- `Bag.dc.html` — referenced resource
- `Footer.dc.html` — referenced resource
- `Gathri.dc.html` — referenced resource
- `GathriDrawer.dc.html` — referenced resource (Ask Gathri panel)
- `GathriLauncher.dc.html` — referenced resource (Gathri button + nudge on every page)
- `Nav.dc.html` — referenced resource
- `Wordmark.dc.html` — referenced resource
- `support.js`, `vendor/react*.js` — the runtime that renders the
  component in a browser; not part of the design.

## Viewing

Serve the folder (e.g. `python3 -m http.server`) and open `Product.dc.html`;
some browsers block the scripts over file://.
