(() => {
  'use strict';

  function mount() {
    const root = document.getElementById('moire-explorer');
    if (!root || root.querySelector('.moire-figure')) return;

    root.innerHTML = `
      <style>
        #moire-explorer { width: 100%; min-width: 0; }
        #moire-explorer * { box-sizing: border-box; }
        #moire-explorer .moire-figure { color: #17382e; background: #f7f7ef; border: 1px solid #cbd4c6; border-radius: 14px; padding: clamp(14px, 3.1vw, 25px); margin: 0; font: 400 15px/1.45 system-ui, sans-serif; }
        #moire-explorer .moire-top, #moire-explorer .moire-controls, #moire-explorer .moire-legend { display: flex; align-items: center; gap: 12px; }
        #moire-explorer .moire-top { justify-content: space-between; margin-bottom: 15px; }
        #moire-explorer .moire-title, #moire-explorer .moire-metric-label { display: block; }
        #moire-explorer .moire-title { color: #17382e; font: 600 clamp(17px, 2.4vw, 22px)/1.2 system-ui, sans-serif; margin: 0; }
        #moire-explorer .moire-model, #moire-explorer .moire-metric-label, #moire-explorer .moire-legend { color: #4a6258; font-size: 12px; }
        #moire-explorer .moire-model { margin-top: 4px; }
        #moire-explorer .moire-metric { text-align: right; flex: 0 0 auto; }
        #moire-explorer .moire-period { display: block; font: 500 clamp(22px, 3.4vw, 32px)/1.1 Georgia, serif; font-variant-numeric: tabular-nums; color: #17382e; }
        #moire-explorer .moire-window { background: #142e29; border-radius: 8px; overflow: hidden; }
        #moire-explorer .moire-plot { display: block; width: 100%; height: clamp(190px, 30vw, 310px); }
        #moire-explorer .moire-legend { gap: 17px; margin-top: 8px; flex-wrap: wrap; }
        #moire-explorer .moire-key { display: inline-flex; align-items: center; gap: 6px; }
        #moire-explorer .moire-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; border: 1px solid #526a61; background: #90dfc3; }
        #moire-explorer .moire-dot-second { background: #f3a979; border-color: #916644; }
        #moire-explorer .moire-controls { margin: 17px 0 0; padding-top: 13px; border-top: 1px solid #d5dbce; gap: 14px; }
        #moire-explorer .moire-label { color: #17382e; margin: 0; font-size: 13px; font-weight: 600; white-space: nowrap; }
        #moire-explorer .moire-slider { display: block; flex: 1 1 auto; width: auto; min-width: 36px; height: 26px; margin: 0; padding: 0; cursor: pointer; accent-color: #386a56; }
        #moire-explorer .moire-slider:focus-visible { outline: 2px solid #386a56; outline-offset: 3px; border-radius: 3px; }
        #moire-explorer .moire-angle { min-width: 3.2em; text-align: right; font-variant-numeric: tabular-nums; font-weight: 650; }
        #moire-explorer .moire-formula { margin: 7px 0 0; color: #4a6258; font-size: 12px; }
        @media (max-width: 410px) {
          #moire-explorer .moire-controls { gap: 9px; }
          #moire-explorer .moire-legend { gap: 12px; }
        }
        @media print { #moire-explorer .moire-controls { display: none; } }
      </style>
      <figure class="moire-figure" aria-labelledby="moire-caption">
        <figcaption class="moire-top" id="moire-caption">
          <div><span class="moire-title">Ideal graphene bilayer</span><div class="moire-model">Calculated lattice geometry</div></div>
          <div class="moire-metric"><span class="moire-metric-label">Predicted period</span><output class="moire-period" for="moire-angle-input" aria-label="Predicted moiré period">10.8 nm</output></div>
        </figcaption>
        <div class="moire-window"><canvas class="moire-plot" role="img" aria-label="Two honeycomb lattices overlaid at a twist angle of 1.3 degrees, with a predicted moiré period of 10.8 nanometres.">The slider sets the twist between two ideal graphene sheets.</canvas></div>
        <div class="moire-legend"><span class="moire-key"><i class="moire-dot" aria-hidden="true"></i> Fixed sheet</span><span class="moire-key"><i class="moire-dot moire-dot-second" aria-hidden="true"></i> Rotated sheet</span></div>
        <div class="moire-controls"><label for="moire-angle-input" class="moire-label">Twist angle</label><input class="moire-slider" type="range" id="moire-angle-input" min="1" max="8" step="0.1" value="1.3" aria-describedby="moire-model-equation"><span class="moire-angle" aria-hidden="true">1.3°</span></div>
        <p class="moire-formula" id="moire-model-equation">L = a / [2 sin(θ/2)] for two unstrained sheets with lattice constant a = 0.246 nm.</p>
      </figure>`;

    const canvas = root.querySelector('.moire-plot');
    const slider = root.querySelector('.moire-slider');
    const angleLabel = root.querySelector('.moire-angle');
    const periodLabel = root.querySelector('.moire-period');
    const context = canvas.getContext('2d');
    const latticeConstant = 0.246;

    function buildSheet(lattice, width, height) {
      // Each triangular Bravais site contributes an A atom, a B atom and three A–B bonds.
      const radius = Math.max(0.64, lattice * 0.115);
      const bond = lattice / Math.sqrt(3);
      const rowHeight = lattice * Math.sqrt(3) / 2;
      const reach = Math.hypot(width, height) / 2 + 2 * lattice;
      const columns = Math.ceil(reach / lattice);
      const rows = Math.ceil(reach / rowHeight);
      const bonds = new Path2D();
      const atoms = new Path2D();
      for (let row = -rows; row <= rows; row++) {
        const y = row * rowHeight;
        const shift = Math.abs(row % 2) * lattice / 2;
        for (let col = -columns; col <= columns; col++) {
          const x = col * lattice + shift;
          bonds.moveTo(x, y + bond);
          bonds.lineTo(x, y);
          bonds.lineTo(x + lattice / 2, y - bond / 2);
          bonds.moveTo(x, y);
          bonds.lineTo(x - lattice / 2, y - bond / 2);
          atoms.moveTo(x + radius, y);
          atoms.arc(x, y, radius, 0, 2 * Math.PI);
          atoms.moveTo(x + radius, y + bond);
          atoms.arc(x, y + bond, radius, 0, 2 * Math.PI);
        }
      }
      return { width, height, lattice, bonds, atoms };
    }

    function plotSheet(angle, sheet, color) {
      context.save();
      context.translate(sheet.width / 2, sheet.height / 2);
      context.rotate(-angle);
      context.strokeStyle = color;
      context.fillStyle = color;
      context.lineWidth = Math.max(0.3, sheet.lattice * 0.07);
      context.globalAlpha = 0.43;
      context.stroke(sheet.bonds);
      context.globalAlpha = 0.87;
      context.fill(sheet.atoms);
      context.restore();
    }

    let sheet;
    function draw(angle) {
      if (!context) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = '#142e29';
      context.fillRect(0, 0, width, height);

      // Preserve atom visibility at mobile widths and limit the physical field of view on desktop.
      const lattice = Math.max(4.8, Math.min(9.5, width / 90));
      if (!sheet || sheet.width !== width || sheet.height !== height) sheet = buildSheet(lattice, width, height);
      plotSheet(0, sheet, '#90dfc3');
      plotSheet(angle * Math.PI / 180, sheet, '#f3a979');

      const scaleLength = 2 * lattice / latticeConstant;
      context.fillStyle = 'rgba(15, 36, 32, 0.94)';
      context.fillRect(8, height - 38, scaleLength + 18, 30);
      context.fillStyle = '#f7f7ef';
      context.font = '11px system-ui, sans-serif';
      context.fillText('2 nm', 16, height - 24);
      context.fillRect(16, height - 19, scaleLength, 1.5);
    }

    let frame = 0;
    function update() {
      const angle = Number(slider.value);
      const period = latticeConstant / (2 * Math.sin(angle * Math.PI / 360));
      angleLabel.textContent = `${angle.toFixed(1)}°`;
      periodLabel.textContent = `${period.toFixed(1)} nm`;
      slider.setAttribute('aria-valuetext', `${angle.toFixed(1)} degrees`);
      canvas.setAttribute('aria-label', `Two honeycomb lattices overlaid at a twist angle of ${angle.toFixed(1)} degrees, with a predicted moiré period of ${period.toFixed(1)} nanometres.`);
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => draw(angle));
    }

    slider.addEventListener('input', update);
    if (window.ResizeObserver) new ResizeObserver(update).observe(canvas);
    else window.addEventListener('resize', update);
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
