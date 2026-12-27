import { useEffect, useRef } from 'react';
import { profile } from '../data/profile.js';

const FRAME_MS = 100;
const FADE_MS = 260;
// The cursor must rest this long in the centre, so passing through it does not start the greeting.
const CENTER_DWELL_MS = 200;
const COUNT = 40;

const FOLDERS = {
  working: ['working', 'working'],
  left: ['looking-left', 'left'],
  right: ['looking-right', 'right'],
  greeting: ['greeting', 'greeting'],
  pointing: ['pointing', 'pointing'],
};

const framePath = (set, n) => {
  const [folder, prefix] = FOLDERS[set];
  return `${import.meta.env.BASE_URL}animations/${folder}/${prefix}_${String(n).padStart(4, '0')}.webp`;
};

// Frame ranges are [set, first, last]; all numbers refer to the original files.
const DESKTOP = {
  idle: ['working', 10, 22], // typing only, played back and forth
  left: [['left', 9, 34]], // 2.6 s
  right: [['right', 11, 34]], // 2.4 s
  greeting: [['greeting', 1, 40], ['pointing', 21, 40]],
};
// Phones use only the greeting frames: they have no lettering painted into them,
// so the tighter crop never shows half a word.
const COMPACT = {
  idle: ['greeting', 1, 10],
  greeting: [['greeting', 1, 40]],
};

const PROMPT = 'Move cursor to call me!';

export default function CharacterHero() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const messageRef = useRef(null);
  const apiRef = useRef({});

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const compactQuery = window.matchMedia('(max-width: 768px), (hover: none)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Preload all 200 frames; keep references so they stay cached.
    const images = {};
    let alive = true;
    let failed = 0;
    for (const set of Object.keys(FOLDERS)) {
      images[set] = Array.from({ length: COUNT }, (_, i) => {
        const img = new Image();
        img.onerror = () => {
          failed += 1;
          stage.dataset.failed = String(failed);
          console.error('Missing animation frame:', img.src);
        };
        img.onload = () => {
          if (alive) stage.dataset.loaded = String(Number(stage.dataset.loaded || 0) + 1);
        };
        img.src = framePath(set, i + 1);
        return img;
      });
    }
    stage.dataset.loaded = '0';

    let compact = compactQuery.matches;
    const plan = () => (compact ? COMPACT : DESKTOP);

    let action = 'idle';
    let queue = []; // remaining [set, first, last] segments
    let segment = plan().idle;
    let frame = segment[1];
    let direction = 1;
    let elapsed = 0;
    let previous = null;
    let shown = null; // image currently on the canvas
    let fadeFrom = null;
    let fade = 0;
    let zone = null;
    let dwell = 0;
    let dirty = true;
    let raf = 0;

    const say = (text) => {
      const el = messageRef.current;
      if (el.textContent === text) return;
      el.textContent = text;
    };

    const promptText = () => (compact ? 'Tap me to say hello!' : PROMPT);

    const startSegment = (next) => {
      fadeFrom = shown;
      fade = FADE_MS;
      segment = next;
      frame = next[1];
      direction = 1;
      elapsed = 0;
      dirty = true;
    };

    const play = (name) => {
      action = name;
      stage.dataset.action = name;
      if (name === 'idle') {
        queue = [];
        say(promptText());
        startSegment(plan().idle);
        return;
      }
      const [first, ...rest] = plan()[name];
      queue = rest;
      if (name === 'left') say('Anyone here on the left?');
      if (name === 'right') say('Anyone here on the right?');
      if (name === 'greeting') say("Hey, it's you!");
      startSegment(first);
    };

    const advance = () => {
      const [set, first, last] = segment;
      if (action === 'idle') {
        if (frame >= last) direction = -1;
        else if (frame <= first) direction = 1;
        frame += direction;
      } else if (frame < last) {
        frame += 1;
      } else if (queue.length) {
        startSegment(queue.shift());
        return;
      } else {
        const finished = action;
        play('idle');
        // A side the cursor moved to during the greeting reacts once it ends.
        if (finished === 'greeting' && (zone === 'left' || zone === 'right')) play(zone);
        return;
      }
      if (action === 'greeting') {
        if (set === 'pointing' || frame >= 34) say('Check out the portfolio');
        else if (frame >= 20) say('Hiiii!');
      }
      dirty = true;
    };

    const draw = () => {
      const img = images[segment[0]][frame - 1];
      if (!img.complete || !img.naturalWidth) return false;
      // Source crop: full 16:9 frame on desktop, a near-square crop on phones.
      const sx = compact ? 298 : 0;
      const sw = compact ? 760 : 1280;
      if (canvas.width !== sw) canvas.width = sw;
      if (canvas.height !== 720) canvas.height = 720;
      const fading = fade > 0 && fadeFrom;
      ctx.globalAlpha = 1;
      if (fading) {
        ctx.drawImage(fadeFrom, sx, 0, sw, 720, 0, 0, sw, 720);
        ctx.globalAlpha = 1 - fade / FADE_MS;
      }
      ctx.drawImage(img, sx, 0, sw, 720, 0, 0, sw, 720);
      ctx.globalAlpha = 1;
      if (!fading) shown = img;
      stage.dataset.frame = `${segment[0]}:${frame}`;
      return true;
    };

    const tick = (time) => {
      const delta = previous === null ? 0 : Math.min(time - previous, 100);
      previous = time;
      const still = reducedQuery.matches && action === 'idle';
      if (!still) elapsed += delta;
      if (fade > 0) {
        fade -= delta;
        dirty = true;
      }
      if (elapsed >= FRAME_MS) {
        elapsed -= FRAME_MS;
        advance();
      }
      if (dirty && draw()) dirty = fade > 0;
      raf = requestAnimationFrame(tick);
    };

    // Zones run across the full page width, within the height of the artwork.
    const zoneAt = (x, y) => {
      const box = stage.getBoundingClientRect();
      if (y < box.top || y > box.bottom) return null;
      const p = (x - box.left) / box.width;
      return p < 0.3 ? 'left' : p > 0.7 ? 'right' : 'center';
    };

    const leaveZones = () => {
      zone = null;
      clearTimeout(dwell);
    };

    // Reactions start only when the cursor enters a new zone.
    const onMove = (event) => {
      if (compact || event.pointerType === 'touch') return;
      const next = zoneAt(event.clientX, event.clientY);
      if (next === zone) return;
      leaveZones();
      zone = next;
      if (!next || action === 'greeting') return; // the greeting is never interrupted
      if (next === 'center') dwell = setTimeout(() => greet(), CENTER_DWELL_MS);
      else play(next);
    };
    const greet = () => {
      if (action !== 'greeting') play('greeting');
    };
    const onClick = () => {
      if (compact) greet();
    };
    const onModeChange = () => {
      compact = compactQuery.matches;
      leaveZones();
      shown = null;
      play('idle');
    };

    apiRef.current.greet = greet;
    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('pointerleave', leaveZones);
    stage.addEventListener('click', onClick);
    compactQuery.addEventListener('change', onModeChange);
    stage.dataset.action = 'idle';
    say(promptText());
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(dwell);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', leaveZones);
      stage.removeEventListener('click', onClick);
      compactQuery.removeEventListener('change', onModeChange);
    };
  }, []);

  return (
    <header className="hero" id="home">
      <div className="stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          width="1280"
          height="720"
          role="img"
          aria-label={`Animated character of ${profile.nickname} working on her laptop`}
        />
        <p className="bubble" ref={messageRef} aria-live="polite">{PROMPT}</p>
      </div>

      <div className="intro">
        <div>
          <h1>{profile.name}</h1>
          <p className="role">{profile.title}</p>
          <p className="lead">{profile.intro}</p>
        </div>
        <div className="actions">
          <p className="instruction">
            <span className="pulse" aria-hidden="true" />
            <span className="on-desktop">{PROMPT}</span>
            <span className="on-touch">Tap the character to say hello!</span>
          </p>
          <div className="buttons">
            <a className="button" href="#about">Check out the portfolio ↓</a>
            <button className="button ghost" type="button" onClick={() => apiRef.current.greet?.()}>
              Say hello
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
