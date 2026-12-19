/**
 * Rubelle Strawberry Slow Melt — WebGL Chroma-Green Video Scroll Stage
 * Exact recreation of the frame-accurate dual-video scroll engine,
 * with graceful fade-out once the user scrolls past the pinned cake section into #shop.
 */

const VIDEO1_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_024045_f0fa407b-052a-4711-8b6b-f4a0814440a9.mp4';
const VIDEO2_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_120414_6b08c7e4-e655-4af2-9840-86e98377dbe0.mp4';
const STILL_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261218_115658_f56b9fdb-2abf-43f5-bd03-04c269af288a.png';

const resizerUrl = (width: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(STILL_URL)}&w=${width}&q=85`;

const FPS = 25;
const CREAM_TOP = 1.58;
const CAKE_TOP = 2.77;
const PIN_LEN = 1.3;
const P_MAX = 1.17;
const CAKE_END_S = CAKE_TOP + 2.3; // 5.07 (start of #shop section)
const MAX_CACHED_BITMAPS = 36;

const VIDEO1_FRAMES = 154;
const VIDEO2_FRAMES = 106;

const MAP_V1: [number, number][] = [
  [0, 0],
  [0.12, 1.0],
  [0.33, 1.85],
  [0.98, 2.4],
  [1.25, 3.0],
  [1.6, 3.62],
  [1.735, 3.75],
  [2.77, 6.12],
];

const MAP_V2: [number, number][] = [
  [0, 0],
  [0.32, 0.8],
  [0.8, 2.6],
  [1, 4.2],
];

const SECTION_LABELS = ['الفصل ١', 'الفصل ٢', 'الفصل ٣', 'الفصل ٤'];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function ramp(x: number, a: number, b: number): number {
  return clamp((x - a) / (b - a), 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function pieceMap(x: number, pts: [number, number][]): number {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    if (x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return pts[pts.length - 1][1];
}

interface ClipCache {
  url: string;
  count: number;
  blobs: Map<number, Blob>;
  bitmaps: Map<number, ImageBitmap>;
  decoding: Set<number>;
  started: boolean;
  video?: HTMLVideoElement;
  destroyed: boolean;
}

function createClipCache(url: string, count: number): ClipCache {
  return {
    url,
    count,
    blobs: new Map(),
    bitmaps: new Map(),
    decoding: new Set(),
    started: false,
    destroyed: false,
  };
}

export interface StageController {
  destroy: () => void;
  scrollToStory: (sTarget: number) => void;
  scrollToElement: (id: string) => void;
}

export function initRubelleStage(): StageController {
  const html = document.documentElement;
  const body = document.body;
  const canvas = document.getElementById('stage') as HTMLCanvasElement | null;
  if (!canvas) {
    html.classList.remove('rv-pending');
    return {
      destroy: () => {},
      scrollToStory: () => {},
      scrollToElement: (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      },
    };
  }

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let destroyed = false;

  // Viewport height & layout tier tracking
  let lastInnerW = window.innerWidth;
  let lastStoredH = window.innerHeight;
  let isPortrait = false;
  let vh = window.innerHeight;
  let vw = window.innerWidth;
  let unit = 1;
  let cw = 1920;
  let ch = 1080;

  function updateViewportMetrics(force = false) {
    vw = window.innerWidth;
    const rawH = window.innerHeight;
    const mobileLike = vw <= 820;
    if (force || !mobileLike || vw !== lastInnerW || Math.abs(rawH - lastStoredH) > 120) {
      lastStoredH = rawH;
      lastInnerW = vw;
      html.style.setProperty('--H', `${rawH}px`);
    }
    vh = lastStoredH || rawH;
    isPortrait = vw <= 820 || (vh > vw && vw <= 1100);
    html.classList.toggle('pt', isPortrait);
    unit = isPortrait ? Math.min(vw / 390, vh / 700) : Math.min(vw / 1440, vh / 635);

    // Stage cover size (16:9)
    cw = Math.max(vw, vh * (16 / 9));
    ch = cw * (9 / 16);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backW = Math.min(Math.round(cw * dpr), 1920);
    const backH = Math.round(backW * (9 / 16));
    if (canvas!.width !== backW || canvas!.height !== backH) {
      canvas!.width = backW;
      canvas!.height = backH;
    }
    canvas!.style.width = `${cw}px`;
    canvas!.style.height = `${ch}px`;
    if (gl) {
      gl.viewport(0, 0, canvas!.width, canvas!.height);
    }
  }

  // WebGL setup with exact shader from brief
  const gl = canvas.getContext('webgl', {
    premultipliedAlpha: true,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  });

  let texA: WebGLTexture | null = null;
  let texB: WebGLTexture | null = null;
  let locM: WebGLUniformLocation | null = null;
  let locDs: WebGLUniformLocation | null = null;
  let currentSourceA: string | null = null;
  let currentSourceB: string | null = null;
  let lastDrawSig = '';

  function createTex(): WebGLTexture | null {
    if (!gl) return null;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  if (gl) {
    const vsSrc = `
      attribute vec2 p;
      varying vec2 v;
      void main() {
        v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
        gl_Position = vec4(p, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision mediump float;
      varying vec2 v;
      uniform sampler2D A;
      uniform sampler2D B;
      uniform float m;
      uniform float ds;
      void main() {
        vec3 c = mix(texture2D(A, v).rgb, texture2D(B, v).rgb, m);
        float d = c.g - max(c.r, c.b);
        float a = 1. - smoothstep(.10, .38, d);
        a *= 1. - smoothstep(0., .05, c.g - c.r) * smoothstep(-.06, 0., c.b - c.r);
        if (a < .999) c = clamp((c - (1. - a) * vec3(.05, .97, .08)) / max(a, .25), 0., 1.);
        c.g = min(c.g, max(c.r, c.b) * .96);
        c.g = mix(c.g, min(c.g, (c.r + c.b) * .5 + .02), ds);
        float red = clamp((c.r - max(c.g, c.b)) * 2.2, 0., 1.);
        c = mix(c, c * vec3(1.08, 1.1, 1.0) + vec3(0., 0., .05) * c.r, red);
        gl_FragColor = vec4(c * a, a);
      }
    `;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locP = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(locP);
    gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0);

    texA = createTex();
    texB = createTex();
    gl.uniform1i(gl.getUniformLocation(prog, 'A'), 0);
    gl.uniform1i(gl.getUniformLocation(prog, 'B'), 1);
    locM = gl.getUniformLocation(prog, 'm');
    locDs = gl.getUniformLocation(prog, 'ds');

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  updateViewportMetrics(true);

  let posterCanvas: HTMLCanvasElement | null = null;
  let stageMarkedReady = false;

  function markReady() {
    if (!stageMarkedReady) {
      stageMarkedReady = true;
      canvas!.classList.add('ready');
    }
  }

  function uploadTex(unitIdx: number, tex: WebGLTexture, source: ImageBitmap | HTMLCanvasElement) {
    if (!gl) return;
    gl.activeTexture(unitIdx === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  }

  function drawFramePair(
    srcA: ImageBitmap | HTMLCanvasElement,
    keyA: string,
    srcB: ImageBitmap | HTMLCanvasElement,
    keyB: string,
    mix: number,
    despill: number
  ) {
    if (!gl || !texA || !texB) return;
    const sig = `${keyA}|${keyB}|${mix.toFixed(3)}|${despill}`;
    if (sig === lastDrawSig) return;
    lastDrawSig = sig;

    if (currentSourceA === keyB && currentSourceB === keyA) {
      const tmpT = texA;
      texA = texB;
      texB = tmpT;
      currentSourceA = keyA;
      currentSourceB = keyB;
    }

    if (currentSourceA !== keyA) {
      uploadTex(0, texA, srcA);
      currentSourceA = keyA;
    }
    if (currentSourceB !== keyB) {
      uploadTex(1, texB, srcB);
      currentSourceB = keyB;
    }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1f(locM, mix);
    gl.uniform1f(locDs, despill);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    markReady();
  }

  // Build Poster (1440×810, #0CF714, still w=1440 at 72.02% scale centered)
  function buildPoster() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (destroyed) return;
      const pc = document.createElement('canvas');
      pc.width = 1440;
      pc.height = 810;
      const ctx = pc.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#0CF714';
      ctx.fillRect(0, 0, 1440, 810);
      const scale = 0.7202;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (1440 - dw) / 2;
      const dy = (810 - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
      posterCanvas = pc;
      if (lastDrawSig === '') {
        drawFramePair(pc, 'poster', pc, 'poster', 0, 0);
      }
    };
    img.src = resizerUrl(1440);
  }

  // Build keyed strawberry cut-out PNG (w=720, crop x=140, y=66, w=640, h=654 on 1440 scale)
  function buildBerryCutout() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (destroyed) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const ratio = w / 1440;
      const sx = Math.round(140 * ratio);
      const sy = Math.round(66 * ratio);
      const sw = Math.min(Math.round(640 * ratio), w - sx);
      const sh = Math.min(Math.round(654 * ratio), h - sy);
      if (sw <= 0 || sh <= 0) return;

      const c = document.createElement('canvas');
      c.width = sw;
      c.height = sh;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const imgData = ctx.getImageData(0, 0, sw, sh);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const diff = (g - Math.max(r, b)) / 255;
        const a = 1 - smoothstep(0.1, 0.38, diff);
        const clampedG = Math.min(g, Math.max(r, b) * 0.96);
        d[i + 1] = clampedG;
        d[i + 3] = Math.round(a * 255);
      }
      ctx.putImageData(imgData, 0, 0);
      const dataUrl = c.toDataURL('image/png');

      document.querySelectorAll<HTMLImageElement>('.mini-berry, .cta-berry').forEach((el) => {
        el.src = dataUrl;
        el.classList.add('ready');
      });
    };
    img.src = resizerUrl(720);
  }

  buildPoster();
  buildBerryCutout();

  // Frame caches & capture
  const clip1 = createClipCache(VIDEO1_URL, VIDEO1_FRAMES);
  const clip2 = createClipCache(VIDEO2_URL, VIDEO2_FRAMES);

  function evictLRU(clip: ClipCache, currentIdx: number) {
    while (clip.bitmaps.size > MAX_CACHED_BITMAPS) {
      let farthestIdx = -1;
      let farthestDist = -1;
      clip.bitmaps.forEach((_bm, idx) => {
        const dist = Math.abs(idx - currentIdx);
        if (dist > farthestDist) {
          farthestDist = dist;
          farthestIdx = idx;
        }
      });
      if (farthestIdx === -1) break;
      const old = clip.bitmaps.get(farthestIdx);
      old?.close();
      clip.bitmaps.delete(farthestIdx);
    }
  }

  function decodeFrame(clip: ClipCache, idx: number, currentIdx: number) {
    if (idx < 0 || idx >= clip.count || clip.destroyed) return;
    if (clip.bitmaps.has(idx) || clip.decoding.has(idx)) return;
    const blob = clip.blobs.get(idx);
    if (!blob) return;
    clip.decoding.add(idx);
    createImageBitmap(blob)
      .then((bm) => {
        clip.decoding.delete(idx);
        if (clip.destroyed) {
          bm.close();
          return;
        }
        clip.bitmaps.set(idx, bm);
        evictLRU(clip, currentIdx);
      })
      .catch(() => {
        clip.decoding.delete(idx);
      });
  }

  function getNearestDecoded(clip: ClipCache, idx: number): { idx: number; bm: ImageBitmap } | null {
    const exact = clip.bitmaps.get(idx);
    if (exact) return { idx, bm: exact };
    for (let dist = 1; dist <= 12; dist++) {
      const lo = clip.bitmaps.get(idx - dist);
      if (lo) return { idx: idx - dist, bm: lo };
      const hi = clip.bitmaps.get(idx + dist);
      if (hi) return { idx: idx + dist, bm: hi };
    }
    return null;
  }

  function captureClip(clip: ClipCache) {
    if (clip.started || clip.destroyed) return;
    clip.started = true;

    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = clip.url;
    clip.video = video;

    const cap = document.createElement('canvas');
    cap.width = 1440;
    cap.height = 810;
    const cctx = cap.getContext('2d');
    if (!cctx) return;

    let seekPassStarted = false;
    let captureTimer: number | undefined;

    const grabBlob = (idx: number) => {
      if (clip.destroyed || idx < 0 || idx >= clip.count || clip.blobs.has(idx)) return;
      cctx.drawImage(video, 0, 0, 1440, 810);
      cap.toBlob(
        (blob) => {
          if (blob && !clip.destroyed && !clip.blobs.has(idx)) {
            clip.blobs.set(idx, blob);
          }
        },
        'image/jpeg',
        0.9
      );
    };

    const fillMissingFrames = async () => {
      if (seekPassStarted || clip.destroyed) return;
      seekPassStarted = true;
      if (captureTimer !== undefined) clearTimeout(captureTimer);
      video.pause();

      for (let i = 0; i < clip.count; i++) {
        if (clip.destroyed) break;
        if (clip.blobs.has(i)) continue;
        await new Promise<void>((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          const onSeeked = () => {
            grabBlob(i);
            done();
          };
          video.addEventListener('seeked', onSeeked);
          video.currentTime = Math.min((i + 0.5) / FPS, Math.max(0, video.duration - 0.02));
          window.setTimeout(done, 450);
        });
      }
      if (!clip.destroyed) {
        video.src = '';
        video.load();
      }
    };

    const hasRvfc = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;

    video.addEventListener(
      'loadeddata',
      () => {
        if (clip.destroyed) return;
        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 6;
        if (hasRvfc) {
          video.playbackRate = 1.5;
          const onFrame = (_now: number, meta: VideoFrameCallbackMetadata) => {
            if (clip.destroyed || seekPassStarted) return;
            const idx = Math.round(meta.mediaTime * FPS);
            grabBlob(idx);
            if (!video.ended && !video.paused) {
              (video as HTMLVideoElement & { requestVideoFrameCallback: (cb: typeof onFrame) => void }).requestVideoFrameCallback(onFrame);
            }
          };
          (video as HTMLVideoElement & { requestVideoFrameCallback: (cb: typeof onFrame) => void }).requestVideoFrameCallback(onFrame);
          video.addEventListener('ended', () => fillMissingFrames(), { once: true });
          captureTimer = window.setTimeout(() => fillMissingFrames(), (dur / 1.5 + 4) * 1000);
          video.play().catch(() => fillMissingFrames());
        } else {
          fillMissingFrames();
        }
      },
      { once: true }
    );

    video.addEventListener(
      'error',
      () => {
        // Silently degrade to poster / CSS backdrop on network error
      },
      { once: true }
    );
  }

  const captureTimeout = window.setTimeout(() => {
    if (destroyed) return;
    captureClip(clip1);
    captureClip(clip2);
  }, 1300);

  // DOM References
  const dotsEl = document.querySelector<HTMLElement>('.dots');
  const raptureEl = document.querySelector<HTMLElement>('.rapture-word');
  const t3El = document.querySelector<HTMLElement>('.t3');
  const t3LabelEl = document.querySelector<HTMLElement>('.t3-label');
  const ctaPinEl = document.querySelector<HTMLElement>('.cta-pin');
  const ctaBerryEl = document.querySelector<HTMLElement>('.cta-berry');
  const cakeBg2El = document.querySelector<HTMLElement>('.cake-bg2');
  const sideIndEl = document.querySelector<HTMLElement>('.side-ind');
  const sideStarEl = document.querySelector<HTMLElement>('.side-star');
  const railLabelEl = document.querySelector<HTMLElement>('.rail-label');
  const railFillEl = document.querySelector<HTMLElement>('.rail-fill');

  let activeSectionIdx = 1;
  let railFadeTimer: number | undefined;

  function setRailSection(idx: number) {
    if (idx === activeSectionIdx) return;
    activeSectionIdx = idx;
    if (!railLabelEl) return;
    railLabelEl.style.opacity = '0';
    if (railFadeTimer !== undefined) clearTimeout(railFadeTimer);
    railFadeTimer = window.setTimeout(() => {
      if (destroyed || !railLabelEl) return;
      railLabelEl.textContent = SECTION_LABELS[idx - 1] || 'الفصل ١';
      railLabelEl.style.opacity = '1';
    }, 180);
  }

  // Smooth wheel scroll state
  let targetY = window.scrollY;
  let curY = window.scrollY;
  let wheelActive = false;
  let sView = window.scrollY / Math.max(1, vh);
  let lastTs = performance.now();
  const bootTs = performance.now();

  function maxScrollY(): number {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  const onWheel = (e: WheelEvent) => {
    if (reducedMotion) return;
    if (e.ctrlKey) return;
    // Allow normal scroll inside modals/drawers
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('[data-scroll-lock="true"]')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 16;
    else if (e.deltaMode === 2) delta *= window.innerHeight;

    // Only apply wheel smoothing during the scroll story section (for ultra-silky scrub)
    if (window.scrollY < CAKE_END_S * vh - 40) {
      e.preventDefault();
      if (!wheelActive) {
        curY = window.scrollY;
        targetY = window.scrollY;
        wheelActive = true;
      }
      targetY = clamp(targetY + delta, 0, maxScrollY());
    } else {
      wheelActive = false;
      targetY = window.scrollY;
      curY = window.scrollY;
    }
  };

  const onNativeScroll = () => {
    if (!wheelActive) {
      curY = window.scrollY;
      targetY = window.scrollY;
    } else if (Math.abs(window.scrollY - curY) > 6) {
      // Touch / scrollbar / key jump resets smooth target
      wheelActive = false;
      curY = window.scrollY;
      targetY = window.scrollY;
    }
  };

  const onResize = () => {
    updateViewportMetrics(false);
    lastDrawSig = '';
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onNativeScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  // Main Animation Loop
  let rafId = 0;

  function tick(now: number) {
    if (destroyed) return;
    const dt = Math.min(64, Math.max(1, now - lastTs));
    lastTs = now;

    if (wheelActive && !reducedMotion) {
      const k = 1 - Math.pow(0.9, dt / 16.67);
      curY += (targetY - curY) * k;
      if (Math.abs(targetY - curY) < 0.5) {
        curY = targetY;
        wheelActive = false;
      }
      window.scrollTo(0, curY);
    }

    const sRaw = window.scrollY / Math.max(1, vh);
    if (reducedMotion) {
      sView = sRaw;
    } else {
      const ks = 1 - Math.pow(0.65, dt / 16.67);
      sView += (sRaw - sView) * ks;
    }

    const s = sView;
    const p = clamp(((s - CAKE_TOP) / PIN_LEN) * P_MAX, 0, P_MAX);
    const inShop = sRaw >= CAKE_END_S - 0.12;
    body.classList.toggle('in-shop', inShop);

    // Stage fade-out cleanly as user enters the storefront section below the pinned cake
    if (sRaw > CAKE_TOP + PIN_LEN + 0.18) {
      const exitFade = 1 - ramp(sRaw, CAKE_TOP + PIN_LEN + 0.18, CAKE_END_S - 0.08);
      canvas!.style.opacity = stageMarkedReady ? String(exitFade) : '0';
      canvas!.classList.toggle('stage-exit', exitFade <= 0.01);
    } else {
      canvas!.classList.remove('stage-exit');
      if (stageMarkedReady) {
        canvas!.style.opacity = '1';
      }
    }

    // Active clip & time
    const inPin = s >= CAKE_TOP;
    let clip: ClipCache;
    let t = 0;
    let despill = 0;

    if (!inPin) {
      clip = clip1;
      despill = 0;
      if (reducedMotion) {
        t = s < 0.98 ? 0 : s < 2.0 ? 2.6 : 6.12;
      } else {
        t = pieceMap(s, MAP_V1);
      }
    } else {
      clip = clip2;
      despill = 1;
      if (reducedMotion) {
        t = p > 0.9 ? 4.2 : 0;
      } else {
        t = pieceMap(Math.min(p, 1), MAP_V2);
      }
    }

    // Only decode & render WebGL while near/in the story
    if (sRaw < CAKE_END_S + 0.15) {
      const f = clamp(t * FPS, 0, clip.count - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(clip.count - 1, i0 + 1);
      const mix = f - i0;

      for (let ahead = -1; ahead <= 3; ahead++) {
        decodeFrame(clip, i0 + ahead, i0);
      }

      const n0 = getNearestDecoded(clip, i0);
      const n1 = getNearestDecoded(clip, i1);

      if (n0 && n1) {
        const prefix = inPin ? 'v2_' : 'v1_';
        drawFramePair(n0.bm, `${prefix}${n0.idx}`, n1.bm, `${prefix}${n1.idx}`, n0.idx === n1.idx ? 0 : mix, despill);
      } else if (posterCanvas && (!inPin || i0 < 30)) {
        drawFramePair(posterCanvas, 'poster', posterCanvas, 'poster', 0, 0);
      }
    }

    // Stage placement & idle sway
    let cx = vw / 2;
    if (isPortrait) {
      let fx = 0.5;
      if (!inPin) {
        if (t <= 2.0) fx = 0.36;
        else if (t < 2.6) fx = 0.36 + ((t - 2.0) / 0.6) * (0.5 - 0.36);
        else fx = 0.5;
      }
      cx = clamp(vw / 2 + (0.5 - fx) * cw, vw - cw / 2, cw / 2);
    }
    const x = cx - cw / 2;
    const y = (vh - ch) / 2;

    if (!reducedMotion && s < 0.1) {
      const swayAmt = 8 * Math.sin((2 * Math.PI * (now - bootTs)) / 4400) * (1 - s / 0.1);
      const ox = cw * 0.37;
      const oy = ch * 0.487;
      canvas!.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(1) translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) rotate(${swayAmt.toFixed(3)}deg) translate(${(-ox).toFixed(1)}px, ${(-oy).toFixed(1)}px)`;
    } else {
      canvas!.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }

    // Scroll-driven UI
    if (dotsEl) {
      dotsEl.classList.toggle('dash', s > 0.4 && s < 1.2);
    }

    if (raptureEl) {
      raptureEl.style.opacity = String(reducedMotion ? (s >= 1.7 ? 1 : 0) : ramp(s, 1.62, 1.735));
    }

    // Pinned overlays fade out cleanly when scrolling into #shop
    const shopExitMask = 1 - ramp(sRaw, CAKE_TOP + PIN_LEN + 0.12, CAKE_END_S - 0.15);
    const outPin = 1 - ramp(p, 0.82, 0.87);
    const t3LblOp = (reducedMotion ? (p >= 0.18 && p < 0.82 ? 1 : 0) : ramp(p, 0.08, 0.18) * outPin) * shopExitMask;
    const t3TitleOp = (reducedMotion ? (p >= 0.41 && p < 0.82 ? 1 : 0) : ramp(p, 0.32, 0.41) * outPin) * shopExitMask;
    const ctaOp = (reducedMotion ? (p >= 0.92 ? 1 : 0) : ramp(p, 0.92, 1.15)) * shopExitMask;

    if (t3El) t3El.style.opacity = String(Math.max(t3LblOp, t3TitleOp));
    if (t3LabelEl) t3LabelEl.style.opacity = String(t3LblOp);
    if (ctaPinEl) {
      ctaPinEl.style.opacity = String(ctaOp);
      ctaPinEl.classList.toggle('on', ctaOp > 0.5);
    }
    if (ctaBerryEl) ctaBerryEl.style.opacity = String(ctaOp);
    if (cakeBg2El) cakeBg2El.style.opacity = String(ctaOp);

    if (sideIndEl) {
      sideIndEl.style.opacity = String(ramp(s, 2.62, 2.77) * shopExitMask);
    }
    if (sideStarEl) {
      sideStarEl.style.top = `${clamp((p / P_MAX) * 100, 0, 100).toFixed(2)}%`;
    }

    // Rail progress
    let secIdx = 1;
    let prog = 0;
    if (s < 1.08) {
      secIdx = 1;
      prog = s / 1.08;
    } else if (s < 2.27) {
      secIdx = 2;
      prog = (s - 1.08) / 1.19;
    } else if (p < 0.92) {
      secIdx = 3;
      prog = (s - 2.27) / (0.5 + (0.92 * PIN_LEN) / P_MAX);
    } else {
      secIdx = 4;
      prog = (p - 0.92) / (P_MAX - 0.92);
    }
    setRailSection(secIdx);
    if (railFillEl) {
      railFillEl.style.height = `${clamp(prog * 100, 8, 100).toFixed(1)}%`;
    }

    // Chrome colour flips over cream section
    const creamTopPx = (CREAM_TOP - sRaw) * vh;
    const cakeTopPx = (CAKE_TOP - sRaw) * vh;
    const isOverCream = (lineY: number) => creamTopPx <= lineY && lineY < cakeTopPx;
    const flipUnit = isPortrait ? 1 : unit;
    body.classList.toggle('light-nav', !inShop && isOverCream(36 * flipUnit));
    body.classList.toggle('light-rail', !inShop && isOverCream(vh / 2));
    body.classList.toggle('light-plus', !inShop && isOverCream(vh - 50 * flipUnit));

    rafId = window.requestAnimationFrame(tick);
  }

  rafId = window.requestAnimationFrame(tick);

  // Load entrance animation (runs once)
  let entranceRan = false;
  const runEntrance = () => {
    if (entranceRan || destroyed) return;
    entranceRan = true;
    html.classList.remove('rv-pending');
    if (reducedMotion) return;
    const els = document.querySelectorAll<HTMLElement>('[data-rv]');
    els.forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(24px)' },
          { opacity: 1, transform: 'translateY(0px)' },
        ],
        {
          duration: 1000,
          delay: 120 + i * 85,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        }
      );
    });
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(runEntrance);
  }
  const entranceFallback = window.setTimeout(runEntrance, 400);

  // Scroll reveals for band & cream copy
  let io: IntersectionObserver | undefined;
  const rvEls = document.querySelectorAll<HTMLElement>('.rv');
  if (reducedMotion) {
    rvEls.forEach((el) => el.classList.add('in'));
  } else {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io?.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px' }
    );
    rvEls.forEach((el) => io?.observe(el));
  }

  const scrollToStory = (sTarget: number) => {
    wheelActive = false;
    const y = clamp(sTarget * vh, 0, maxScrollY());
    window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToElement = (id: string) => {
    wheelActive = false;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return {
    destroy: () => {
      destroyed = true;
      clip1.destroyed = true;
      clip2.destroyed = true;
      if (captureTimeout) clearTimeout(captureTimeout);
      if (entranceFallback) clearTimeout(entranceFallback);
      if (railFadeTimer) clearTimeout(railFadeTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      io?.disconnect();
      clip1.bitmaps.forEach((b) => b.close());
      clip2.bitmaps.forEach((b) => b.close());
      clip1.bitmaps.clear();
      clip2.bitmaps.clear();
      if (clip1.video) {
        clip1.video.pause();
        clip1.video.src = '';
      }
      if (clip2.video) {
        clip2.video.pause();
        clip2.video.src = '';
      }
    },
    scrollToStory,
    scrollToElement,
  };
}
