import '@testing-library/jest-dom'

// ── ResizeObserver mock ──────────────────────────────────────────────────────
// jsdom does not implement ResizeObserver. Provide a no-op stub so that
// components using ResizeObserver (e.g. NeonWaveCanvas) don't throw.
if (typeof ResizeObserver === 'undefined') {
  global.ResizeObserver = class ResizeObserver {
    constructor(callback) {
      this._callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// ── HTMLCanvasElement.getContext mock ────────────────────────────────────────
// jsdom does not implement the Canvas 2D API. Provide a minimal stub so that
// NeonWaveCanvas (and any other canvas component) doesn't crash during tests.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () {
    return {
      clearRect: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      stroke: () => {},
      arc: () => {},
      fill: () => {},
      strokeStyle: '',
      lineWidth: 0,
      shadowBlur: 0,
      shadowColor: '',
      globalAlpha: 1,
      fillStyle: '',
    };
  };
}
