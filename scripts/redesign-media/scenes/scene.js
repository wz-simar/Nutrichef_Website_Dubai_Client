// Shared helpers for the dummy video scenes. A scene defines window.renderAt(seconds), a pure
// function of time, and render-scene.mjs screenshots it frame by frame (no real-time animation).
(function () {
  const q = new URLSearchParams(location.search);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = {
    linear: (x) => x,
    inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
    outCubic: (x) => 1 - Math.pow(1 - x, 3),
    inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outBack: (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2),
    // mostly constant speed with soft ends: reads as a continuous camera move in a loop
    drift: (x) => 0.75 * x + 0.25 * (-(Math.cos(Math.PI * x) - 1) / 2),
  };
  const lerp = (a, b, p) => a + (b - a) * p;
  const pending = [];

  /** A Ken Burns layer: an image covering the layer, zoomed (s >= 1) around a focus point (x, y in 0..1). */
  function kbLayer(parent, src) {
    const layer = document.createElement("div");
    layer.className = "kb-layer";
    const img = new Image();
    img.decoding = "sync";
    img.src = src;
    layer.appendChild(img);
    parent.appendChild(layer);
    pending.push(img.decode().catch(() => {}));
    return {
      el: layer,
      set({ s, x, y }) {
        const W = layer.clientWidth;
        const H = layer.clientHeight;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!iw) return;
        const k = Math.max(W / iw, H / ih) * s;
        const dw = iw * k;
        const dh = ih * k;
        const left = clamp(W / 2 - x * dw, W - dw, 0);
        const top = clamp(H / 2 - y * dh, H - dh, 0);
        img.style.width = iw + "px";
        img.style.height = ih + "px";
        img.style.transform = `translate(${left}px, ${top}px) scale(${k})`;
      },
    };
  }

  /**
   * Seamless-loop Ken Burns: the move runs over dur + fade seconds; the last `fade` seconds
   * cross-dissolve into the move's own start so frame(dur) === frame(0).
   */
  function loopKB(parent, src, from, to, { dur, fade = 0.8, curve = ease.drift } = {}) {
    const a = kbLayer(parent, src);
    const b = kbLayer(parent, src);
    const span = dur + fade;
    const at = (p) => {
      const e = curve(clamp(p));
      return { s: lerp(from.s, to.s, e), x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e) };
    };
    return (t) => {
      a.set(at((t + fade) / span));
      const over = t + fade - dur;
      if (over > 0) {
        b.el.style.opacity = String(ease.inOutSine(clamp(over / fade)));
        b.set(at(over / span));
      } else {
        b.el.style.opacity = "0";
      }
    };
  }

  const ready = () =>
    Promise.all([document.fonts.ready, ...pending, ...Array.from(document.images, (im) => im.decode().catch(() => {}))]);
  window.Scene = { q, clamp, seg, ease, lerp, kbLayer, loopKB, ready };
  window.__mockReady = false;
  window.addEventListener("load", () => {
    ready().then(() => {
      if (window.renderAt) window.renderAt(0);
      window.__mockReady = true;
    });
  });
})();
