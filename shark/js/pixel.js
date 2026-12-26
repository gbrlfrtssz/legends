// Pixel drawing kit shared by the Legends games.
window.FL = window.FL || {};
(() => {
  const OUT = [20, 18, 28],
    WHITE = [250, 248, 240];
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    css = (c) => `rgb(${c.map(Math.round).join()})`;
  const dk = (c, f = 0.72) => c.map((v) => v * f),
    lt = (c, f = 0.25) => c.map((v) => v + (255 - v) * f);
  const SKIN = ['#F0B283', '#C98A5B', '#8F5A3A', '#6B4029', '#E0A676'].map(hex),
    HAIR = ['#3A2417', '#15131A', '#C98A2E', '#7A4322', '#B4481E'].map(hex);
  const pack = (c) => (c === null ? 0 : typeof c === 'number' ? c : (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0);
  class Px {
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.img = new ImageData(w, h);
      this.d = new Uint32Array(this.img.data.buffer);
      this.clear();
    }
    clear() {
      this.d.fill(0);
      this.x0 = this.w;
      this.y0 = this.h;
      this.x1 = this.y1 = -1;
      return this;
    }
    set(x, y, c) {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      if (x < this.x0) this.x0 = x;
      if (x > this.x1) this.x1 = x;
      if (y < this.y0) this.y0 = y;
      if (y > this.y1) this.y1 = y;
      this.d[y * this.w + x] = typeof c === 'number' ? c : pack(c);
    }
    rect(x0, y0, x1, y1, c) {
      c = pack(c);
      for (let y = Math.round(y0); y <= y1; y++) for (let x = Math.round(x0); x <= x1; x++) this.set(x, y, c);
    }
    disc(cx, cy, rx, ry, c) {
      c = pack(c);
      for (let y = Math.floor(cy - ry); y <= cy + ry + 1; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++)
          if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) this.set(x, y, c);
    }
    // slide a few rows sideways: how hair moves
    slide(y0, y1, x0, x1, n) {
      if (!n) return;
      for (let y = y0; y <= y1; y++) {
        if (y < 0 || y >= this.h) continue;
        const o = [];
        for (let x = x0; x <= x1; x++) o.push(x >= 0 && x < this.w ? this.d[y * this.w + x] : 0);
        for (let x = x0; x <= x1; x++) {
          const v = o[x - n - x0] || 0;
          if (x >= 0 && x < this.w && (v || o[x - x0])) this.set(x, y, v);
        }
      }
    }
    outline() {
      const { w, h, d } = this,
        o = pack(OUT),
        X0 = Math.max(0, this.x0 - 1),
        X1 = Math.min(w - 1, this.x1 + 1),
        Y0 = Math.max(0, this.y0 - 1),
        Y1 = Math.min(h - 1, this.y1 + 1),
        l = [];
      for (let y = Y0; y <= Y1; y++)
        for (let x = X0; x <= X1; x++) {
          const i = y * w + x;
          if (!d[i] && ((x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w]))) l.push(i);
        }
      for (const i of l) d[i] = o;
      return this;
    }
    blit(ctx, X, Y) {
      ctx.putImageData(this.img, X, Y);
    }
  }
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
  };
  FL.px = { Px, OUT, dk, lt, canvas, css, hex, pack };
})();
