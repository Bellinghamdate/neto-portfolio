import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

// Tubes Cursor by Kevin Levron, distributed in threejs-components.
const moduleUrl = 'https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js';

interface TubesEffect {
  tubes: { setColors(colors: number[]): void; setLightsColors(colors: number[]): void };
  dispose(): void;
}

export function TubesBackground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    let active = true;
    let effect: TubesEffect | undefined;
    function changeColors(event: MouseEvent) {
      if (!effect || (event.target instanceof Element && event.target.closest('a, button'))) return;
      const color = () => Math.floor(Math.random() * 0x1000000);
      effect.tubes.setColors(Array.from({length: 3}, color));
      effect.tubes.setLightsColors(Array.from({length: 4}, color));
    }
    async function start() {
      try {
        const { default: TubesCursor } = await import(/* @vite-ignore */ moduleUrl);
        if (!active || !canvas.current) return;
        effect = TubesCursor(canvas.current, {
          tubes: {
            colors: ['#f967fb', '#53bc28', '#6958d5'],
            lights: { intensity: 200, colors: ['#83f36e', '#fe8a2e', '#ff008a', '#60aed5'] }
          }
        });
        document.addEventListener('click', changeColors);
      } catch (error) {
        console.warn('Tubes background unavailable', error);
      }
    }
    void start();
    return () => {
      active = false;
      document.removeEventListener('click', changeColors);
      effect?.dispose();
    };
  }, [reduceMotion]);

  return <div className="tubes-background" aria-hidden="true"><canvas ref={canvas}/></div>;
}
