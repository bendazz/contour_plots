# Surface + Contour Explorer

A tiny front-end-only web app to visualize a 3D surface and its 2D contour side-by-side. No frameworks; uses Plotly.js via CDN.

- Left: 3D surface (current: z = x^2 + y^2)
- Right: 2D contour with matching colorscale

## How to run

Open `index.html` directly in your browser, or serve the folder with a simple HTTP server:

```bash
# Option 1: Python 3 built-in
python3 -m http.server 8000

# Option 2: Node (if you have http-server installed)
# npx http-server -p 8000
```

Then open http://localhost:8000 in your browser.

## Customize the surface

The function is defined in `plot.js` as `fParaboloid(x, y)`. You can swap it or add UI later.

- Adjust domain with `xMin/xMax/yMin/yMax`.
- Adjust grid resolution with `N`.
- Change colorscale by editing the `colorscale` variable (e.g., `'Viridis'`, `'Portland'`, `'Picnic'`).

## Notes

- Layout is responsive; on small screens the panels stack vertically.
- Both plots share the same z-range and colorscale so the visual mapping is consistent.