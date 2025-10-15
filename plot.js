// Surface + Contour plotting with multiple selectable surfaces using Plotly
// No frameworks; this file is loaded by index.html

(function() {
  // Configurable grid and domain
  const N = 60; // grid resolution per axis
  const xMin = -3, xMax = 3;
  const yMin = -3, yMax = 3;

  // Generate linearly spaced array
  function linspace(min, max, n) {
    const arr = new Array(n);
    const step = (max - min) / (n - 1);
    for (let i = 0; i < n; i++) arr[i] = min + step * i;
    return arr;
  }

  // Build meshgrid Z = f(X,Y)
  function computeGrid(f, xs, ys) {
    const Z = new Array(ys.length);
    for (let j = 0; j < ys.length; j++) {
      const y = ys[j];
      const row = new Array(xs.length);
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i];
        row[i] = f(x, y);
      }
      Z[j] = row;
    }
    return Z;
  }

  // Surface functions
  function fParaboloid(x, y) { return x * x + y * y; }
  function fGaussian(x, y) {
    const s = 1.0; // sigma
    return Math.exp(- (x*x + y*y) / (2 * s * s));
  }
  function fBimodal(x, y) {
    const s = 0.6; // sigma
    const g1 = Math.exp(- ((x - 1)*(x - 1) + y*y) / (2 * s * s));
    const g2 = Math.exp(- ((x + 1)*(x + 1) + y*y) / (2 * s * s));
    return g1 + g2;
  }
  function fRipples(x, y) {
    const k = 5.0;
    const r = Math.hypot(x, y);
    if (r === 0) return 1.0; // limit of sin(kr)/(kr) as r->0 is 1
    return Math.sin(k * r) / (k * r);
  }
  function fSineWave(x, y) { return Math.sin(x) + Math.sin(y); }
  function fPlane(x, y) { return 0.5 * x - 0.3 * y; }

  const SURFACES = {
    paraboloid: { name: 'Paraboloid (x^2 + y^2)', fn: fParaboloid },
    gaussian:   { name: 'Gaussian bump', fn: fGaussian },
    bimodal:    { name: 'Bimodal Gaussian', fn: fBimodal },
    ripples:    { name: 'Ripples', fn: fRipples },
    sine:       { name: 'Sine wave', fn: fSineWave },
    plane:      { name: 'Plane', fn: fPlane },
  };

  const xs = linspace(xMin, xMax, N);
  const ys = linspace(yMin, yMax, N);

  // Blue (low) -> Red (high) colorscale
  const colorscale = [
    [0.0, 'rgb(37, 99, 235)'],   // blue-600
    [1.0, 'rgb(239, 68, 68)']    // red-500
  ];

  // Axis extents for custom axes (xy is static; z depends on surface)
  const xyLen = Math.max(Math.abs(xMin), Math.abs(xMax), Math.abs(yMin), Math.abs(yMax));

  // Custom axes colors (RGB)
  const X_COLOR = 'rgb(239,68,68)';   // red-500
  const Y_COLOR = 'rgb(34,197,94)';   // green-500
  const Z_COLOR = 'rgb(59,130,246)';  // blue-500

  // Build custom XY-plane grid at z = 0 (textbook style)
  function makeXYGrid(xmin, xmax, ymin, ymax, count = 13) {
    const traces = [];
    const ysGrid = linspace(ymin, ymax, count);
    for (const y of ysGrid) {
      traces.push({
        type: 'scatter3d', mode: 'lines',
        x: [xmin, xmax], y: [y, y], z: [0, 0],
        line: { color: '#d1d5db', width: 1.5 },
        hoverinfo: 'skip', showlegend: false,
        name: 'xy-grid'
      });
    }
    const xsGrid = linspace(xmin, xmax, count);
    for (const x of xsGrid) {
      traces.push({
        type: 'scatter3d', mode: 'lines',
        x: [x, x], y: [ymin, ymax], z: [0, 0],
        line: { color: '#d1d5db', width: 1.5 },
        hoverinfo: 'skip', showlegend: false,
        name: 'xy-grid'
      });
    }
    return traces;
  }

  function buildAxesTraces(zLen) {
    const xAxisTrace = {
      type: 'scatter3d', mode: 'lines',
      x: [-xyLen, xyLen], y: [0, 0], z: [0, 0],
      line: { color: X_COLOR, width: 6 },
      hoverinfo: 'skip', showlegend: false, name: 'x-axis'
    };
    const yAxisTrace = {
      type: 'scatter3d', mode: 'lines',
      x: [0, 0], y: [-xyLen, xyLen], z: [0, 0],
      line: { color: Y_COLOR, width: 6 },
      hoverinfo: 'skip', showlegend: false, name: 'y-axis'
    };
    const zAxisTrace = {
      type: 'scatter3d', mode: 'lines',
      x: [0, 0], y: [0, 0], z: [-zLen, zLen],
      line: { color: Z_COLOR, width: 6 },
      hoverinfo: 'skip', showlegend: false, name: 'z-axis'
    };
    return [xAxisTrace, yAxisTrace, zAxisTrace];
  }

  function buildSurfaceTrace(Z, zMin, zMax) {
    return {
      type: 'surface',
      x: xs,
      y: ys,
      z: Z,
      colorscale,
      colorbar: { title: 'z', len: 0.8 },
      zmin: zMin, zmax: zMax,
      opacity: 0.95,
      lighting: { ambient: 0.6, diffuse: 0.8, specular: 0.0, roughness: 1.0, fresnel: 0.0 },
      lightposition: { x: 100, y: 200, z: 500 },
      contours: {
        z: {
          show: true,
          usecolormap: true,
          highlightcolor: '#000',
          project: { z: false },
        }
      },
    };
  }

  function buildContourTrace(Z, zMin, zMax) {
    return {
      type: 'contour',
      x: xs,
      y: ys,
      z: Z,
      colorscale,
      zmin: zMin, zmax: zMax,
      contours: {
        coloring: 'heatmap', // or 'lines' for just lines
        showlabels: true,
        labelfont: { size: 10, color: '#111' }
      },
      line: { smoothing: 0.0 },
      colorbar: { title: 'z', len: 0.8 },
    };
  }

  const commonMargin = { l: 40, r: 10, t: 30, b: 40 };

  const surfaceLayoutBase = {
    margin: commonMargin,
    paper_bgcolor: 'white',
    scene: {
      xaxis: {
        range: [-xyLen, xyLen],
        visible: false,
      },
      yaxis: {
        range: [-xyLen, xyLen],
        visible: false,
      },
      aspectmode: 'cube',
      camera: {
        eye: { x: -1.6, y: 1.6, z: 1.1 }
      },
    },
    dragmode: 'orbit',
  };

  const contourLayoutBase = {
    margin: commonMargin,
    xaxis: { title: 'x', range: [xMin, xMax], zeroline: false, scaleanchor: 'y', scaleratio: 1 },
    yaxis: { title: 'y', range: [yMin, yMax], zeroline: false, constrain: 'domain' },
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    toImageButtonOptions: { format: 'png', filename: 'plot', height: 800, width: 800, scale: 2 },
  };

  // Render everything for a given surface key
  const surfaceDiv = document.getElementById('surface');
  const contourDiv = document.getElementById('contour');
  const selectEl = document.getElementById('surface-select');

  function computeZMinMax(Z) {
    let zMin = Infinity, zMax = -Infinity;
    for (const row of Z) {
      for (const v of row) { if (v < zMin) zMin = v; if (v > zMax) zMax = v; }
    }
    // Avoid zero range (flat surfaces)
    if (zMin === zMax) { zMin -= 1; zMax += 1; }
    return { zMin, zMax };
  }

  function renderAll(key) {
    const entry = SURFACES[key] || SURFACES.paraboloid;
    const Z = computeGrid(entry.fn, xs, ys);
    const { zMin, zMax } = computeZMinMax(Z);
    const zLen = Math.max(Math.abs(zMin), Math.abs(zMax));

    const gridTraces = makeXYGrid(xMin, xMax, yMin, yMax, 13);
    const [xAxisTrace, yAxisTrace, zAxisTrace] = buildAxesTraces(zLen);
    const surfaceTrace = buildSurfaceTrace(Z, zMin, zMax);
    const contourTrace = buildContourTrace(Z, zMin, zMax);

    const surfaceLayout = {
      ...surfaceLayoutBase,
      title: `3D Surface: ${entry.name}`,
      scene: {
        ...surfaceLayoutBase.scene,
        zaxis: { range: [-zLen, zLen], visible: false },
      },
    };

    const contourLayout = {
      ...contourLayoutBase,
      title: `Contour: ${entry.name}`,
    };

    // Order matters: grid under, axes then surface
    Plotly.react(surfaceDiv, [...gridTraces, xAxisTrace, yAxisTrace, zAxisTrace, surfaceTrace], surfaceLayout, config);
    Plotly.react(contourDiv, [contourTrace], contourLayout, config);
  }

  // Initial render
  renderAll(selectEl ? selectEl.value : 'paraboloid');

  // UI listener
  if (selectEl) {
    selectEl.addEventListener('change', (e) => renderAll(e.target.value));
  }

  // Handle container resize to ensure full fill
  // Plotly has responsive: true, but sometimes explicit relayout helps when panels change size
  const ro = new ResizeObserver(() => {
    Plotly.Plots.resize(surfaceDiv);
    Plotly.Plots.resize(contourDiv);
  });
  ro.observe(document.querySelector('.container'));
  ro.observe(surfaceDiv);
  ro.observe(contourDiv);
})();
