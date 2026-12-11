import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FairyProfile } from '../types';
import { WING_PALETTES } from './FairyArtwork';
import { soundEngine } from '../utils/sound';
import { Pause, Play, RotateCcw, Sliders, Trophy } from 'lucide-react';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface FlappyFairyGameProps {
  profile: FairyProfile;
  bestScore: number;
  onFinishRun: (score: number, starsCollected: number, gatesCleared: number) => void;
  onOpenCustomize: () => void;
  onOpenLeaderboard: () => void;
  onQuickSwitchFairy: (char: 'cosmo' | 'wanda') => void;
}

interface Pipe {
  x: number;
  gapY: number;
  gapHeight: number;
  passed: boolean;
  hasStar: boolean;
  starCollected: boolean;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
}

const CANVAS_W = 760;
const CANVAS_H = 440;
const FAIRY_X = 165;
const PIPE_WIDTH = 64;
const GRAVITY = 1350;
const FLAP_VELOCITY = -415;

export const FlappyFairyGame: React.FC<FlappyFairyGameProps> = ({
  profile,
  bestScore,
  onFinishRun,
  onOpenCustomize,
  onOpenLeaderboard,
  onQuickSwitchFairy,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [hudScore, setHudScore] = useState(0);
  const [hudStars, setHudStars] = useState(0);
  const [lastRunStats, setLastRunStats] = useState<{
    score: number;
    stars: number;
    gates: number;
    isNewBest: boolean;
  } | null>(null);

  const stateRef = useRef<GameState>('TITLE_MENU');
  const profileRef = useRef<FairyProfile>(profile);
  const bestScoreRef = useRef<number>(bestScore);

  profileRef.current = profile;
  bestScoreRef.current = bestScore;

  // Mutable simulation refs for smooth 60/120fps loop
  const simRef = useRef({
    fairyY: CANVAS_H / 2 - 20,
    fairyVy: 0,
    wingPhase: 0,
    score: 0,
    stars: 0,
    gates: 0,
    pipes: [] as Pipe[],
    sparkles: [] as Sparkle[],
    snow: Array.from({ length: 42 }, () => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      r: 1.5 + Math.random() * 2.5,
      speed: 24 + Math.random() * 38,
      drift: Math.random() * Math.PI * 2,
    })) as Snowflake[],
    scrollX: 0,
    spawnTimer: 0,
  });

  const resetSimulation = useCallback(() => {
    simRef.current.fairyY = CANVAS_H / 2 - 20;
    simRef.current.fairyVy = 0;
    simRef.current.wingPhase = 0;
    simRef.current.score = 0;
    simRef.current.stars = 0;
    simRef.current.gates = 0;
    simRef.current.pipes = [];
    simRef.current.sparkles = [];
    simRef.current.spawnTimer = 0.65;
    setHudScore(0);
    setHudStars(0);
  }, []);

  const spawnSparkles = useCallback((x: number, y: number, count: number, overrideColor?: string) => {
    const wing = WING_PALETTES[profileRef.current.wingColor] || WING_PALETTES.ice;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 110;
      simRef.current.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed - 40,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        color: overrideColor || (i % 2 === 0 ? wing.stroke : '#fde047'),
        size: 3 + Math.random() * 4,
      });
    }
  }, []);

  const startGame = useCallback(() => {
    resetSimulation();
    setLastRunStats(null);
    stateRef.current = 'PLAYING';
    setGameState('PLAYING');
    simRef.current.fairyVy = FLAP_VELOCITY;
    soundEngine.playFlap();
    spawnSparkles(FAIRY_X - 14, simRef.current.fairyY + 6, 8);
  }, [resetSimulation, spawnSparkles]);

  const triggerFlap = useCallback(() => {
    if (stateRef.current === 'TITLE_MENU') {
      startGame();
      return;
    }
    if (stateRef.current === 'PLAYING') {
      simRef.current.fairyVy = FLAP_VELOCITY;
      simRef.current.wingPhase = 0;
      soundEngine.playFlap();
      spawnSparkles(FAIRY_X - 18, simRef.current.fairyY + 4, 6);
    }
  }, [startGame, spawnSparkles]);

  const togglePause = useCallback(() => {
    if (stateRef.current === 'PLAYING') {
      stateRef.current = 'PAUSED';
      setGameState('PAUSED');
    } else if (stateRef.current === 'PAUSED') {
      stateRef.current = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (stateRef.current === 'PLAYING' || stateRef.current === 'TITLE_MENU') {
          e.preventDefault();
          triggerFlap();
        } else if (stateRef.current === 'GAME_OVER' && e.code === 'Space') {
          e.preventDefault();
          startGame();
        }
      } else if (e.code === 'KeyP') {
        togglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startGame, togglePause, triggerFlap]);

  // Main requestAnimationFrame loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawFairy = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      vy: number,
      wingPhase: number,
      p: FairyProfile
    ) => {
      const isCosmo = p.character === 'cosmo';
      const wing = WING_PALETTES[p.wingColor] || WING_PALETTES.ice;
      const tilt = Math.max(-0.42, Math.min(0.55, vy / 620));
      const flapOffset = Math.sin(wingPhase) * 9;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);

      // Wings behind body
      ctx.save();
      ctx.fillStyle = wing.fill;
      ctx.strokeStyle = '#1e1b2e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-15, -4 + flapOffset * 0.6, 15, 9, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = wing.sparkle;
      ctx.beginPath();
      ctx.ellipse(-13, 8 - flapOffset * 0.4, 11, 7, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Torso (shirt)
      ctx.fillStyle = isCosmo ? '#ffffff' : '#fde047';
      ctx.strokeStyle = '#1e1b2e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-10, 6, 20, 17, 5);
      ctx.fill();
      ctx.stroke();

      // Cosmo green tie or Wanda pink brooch
      if (isCosmo) {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(-3, 9);
        ctx.lineTo(3, 9);
        ctx.lineTo(4, 19);
        ctx.lineTo(0, 22);
        ctx.lineTo(-4, 19);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#ff4d94';
        ctx.beginPath();
        ctx.arc(0, 15, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Festive Scarf
      ctx.fillStyle = p.scarfColor;
      ctx.beginPath();
      ctx.roundRect(-12, 4, 24, 6.5, 3);
      ctx.fill();
      ctx.stroke();

      // Scarf flying tail
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(-22, 13 + Math.sin(wingPhase * 0.8) * 3);
      ctx.lineTo(-19, 19 + Math.sin(wingPhase * 0.8) * 3);
      ctx.lineTo(-7, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wand in front
      ctx.strokeStyle = '#1e1b2e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, 11);
      ctx.lineTo(26, -2);
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(10, 11);
      ctx.lineTo(26, -2);
      ctx.stroke();

      // Wand tip
      ctx.save();
      ctx.translate(28, -4);
      ctx.strokeStyle = '#1e1b2e';
      ctx.lineWidth = 2;
      if (p.wand === 'star') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const inner = outer + Math.PI / 5;
          ctx.lineTo(Math.cos(outer) * 8, Math.sin(outer) * 8);
          ctx.lineTo(Math.cos(inner) * 3.5, Math.sin(inner) * 3.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.wand === 'snowflake') {
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.wand === 'tree') {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(7, 5);
        ctx.lineTo(-7, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Head
      ctx.fillStyle = '#fdd6b5';
      ctx.strokeStyle = '#1e1b2e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(1, -9, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hair
      ctx.fillStyle = isCosmo ? '#4ade80' : '#ff4d94';
      ctx.beginPath();
      if (isCosmo) {
        ctx.moveTo(-14, -10);
        ctx.bezierCurveTo(-17, -27, 4, -31, 15, -20);
        ctx.bezierCurveTo(19, -15, 16, -9, 11, -11);
        ctx.bezierCurveTo(3, -18, -7, -17, -14, -10);
      } else {
        ctx.moveTo(-15, -7);
        ctx.bezierCurveTo(-20, -24, 0, -32, 16, -21);
        ctx.bezierCurveTo(20, -14, 15, -8, 11, -12);
        ctx.bezierCurveTo(3, -19, -8, -16, -15, -7);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-2, -10, 4.5, 5.5, 0, 0, Math.PI * 2);
      ctx.ellipse(8, -10, 4.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isCosmo ? '#16a34a' : '#db2777';
      ctx.beginPath();
      ctx.arc(-1, -10, 2.3, 0, Math.PI * 2);
      ctx.arc(9, -10, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Hat / Crown
      if (p.hat === 'crown') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-7, -24);
        ctx.lineTo(-4, -33);
        ctx.lineTo(1, -27);
        ctx.lineTo(6, -33);
        ctx.lineTo(9, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.hat === 'santa') {
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.moveTo(-11, -21);
        ctx.quadraticCurveTo(2, -37, 15, -23);
        ctx.lineTo(9, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-12, -23, 25, 6, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(16, -23, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.hat === 'elf') {
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.moveTo(-11, -21);
        ctx.lineTo(1, -37);
        ctx.lineTo(12, -21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(1, -37, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.hat === 'antlers') {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-5, -22);
        ctx.lineTo(-10, -35);
        ctx.moveTo(6, -22);
        ctx.lineTo(11, -35);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawCandyPipe = (
      ctx: CanvasRenderingContext2D,
      x: number,
      topHeight: number,
      bottomY: number
    ) => {
      const drawColumn = (colX: number, colY: number, colH: number, capOnBottom: boolean) => {
        if (colH <= 0) return;
        ctx.save();
        ctx.beginPath();
        ctx.rect(colX, colY, PIPE_WIDTH, colH);
        ctx.clip();

        // White candy base
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(colX, colY, PIPE_WIDTH, colH);

        // Diagonal peppermint stripes
        ctx.fillStyle = '#e11d48';
        for (let sy = colY - PIPE_WIDTH; sy < colY + colH + PIPE_WIDTH; sy += 24) {
          ctx.beginPath();
          ctx.moveTo(colX, sy);
          ctx.lineTo(colX + PIPE_WIDTH, sy + 20);
          ctx.lineTo(colX + PIPE_WIDTH, sy + 32);
          ctx.lineTo(colX, sy + 12);
          ctx.closePath();
          ctx.fill();
        }

        // Shading highlight
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(colX + 6, colY, 10, colH);
        ctx.restore();

        // Dark cartoon outline
        ctx.strokeStyle = '#1e1b2e';
        ctx.lineWidth = 3;
        ctx.strokeRect(colX, colY, PIPE_WIDTH, colH);

        // Pine Wreath Cap with Snow Frosting
        const capY = capOnBottom ? colY + colH - 22 : colY;
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.roundRect(colX - 6, capY, PIPE_WIDTH + 12, 22, 6);
        ctx.fill();
        ctx.stroke();

        // Snow icing strip on cap
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(colX - 4, capOnBottom ? capY + 13 : capY + 2, PIPE_WIDTH + 8, 7, 4);
        ctx.fill();

        // Red holly berries
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(colX + 12, capY + 10, 3.2, 0, Math.PI * 2);
        ctx.arc(colX + 32, capY + 10, 3.2, 0, Math.PI * 2);
        ctx.arc(colX + 52, capY + 10, 3.2, 0, Math.PI * 2);
        ctx.fill();
      };

      drawColumn(x, 0, topHeight, true);
      drawColumn(x, bottomY, CANVAS_H - 36 - bottomY, false);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current;

      // Update snow even in menu
      for (const s of sim.snow) {
        s.y += s.speed * dt;
        s.x += Math.sin(now * 0.001 + s.drift) * 12 * dt;
        if (s.y > CANVAS_H - 34) {
          s.y = -4;
          s.x = Math.random() * CANVAS_W;
        }
      }

      if (stateRef.current === 'TITLE_MENU') {
        sim.scrollX += 65 * dt;
        sim.wingPhase += 12 * dt;
        sim.fairyY = CANVAS_H / 2 - 20 + Math.sin(now * 0.004) * 10;
      } else if (stateRef.current === 'PLAYING') {
        const speed = 195 + Math.min(115, sim.gates * 4);
        sim.scrollX += speed * dt;
        sim.wingPhase += 18 * dt;

        // Fairy physics
        sim.fairyVy += GRAVITY * dt;
        sim.fairyY += sim.fairyVy * dt;

        // Spawn pipes
        sim.spawnTimer -= dt;
        if (sim.spawnTimer <= 0) {
          const gapHeight = Math.max(122, 154 - sim.gates * 1.1);
          const minY = 65 + gapHeight / 2;
          const maxY = CANVAS_H - 96 - gapHeight / 2;
          const gapY = minY + Math.random() * (maxY - minY);
          sim.pipes.push({
            x: CANVAS_W + 20,
            gapY,
            gapHeight,
            passed: false,
            hasStar: Math.random() < 0.72,
            starCollected: false,
          });
          sim.spawnTimer = Math.max(1.22, 1.65 - sim.gates * 0.012);
        }

        // Update pipes & check collisions
        let crashed = false;
        if (sim.fairyY < 16 || sim.fairyY > CANVAS_H - 50) {
          crashed = true;
        }

        for (let i = sim.pipes.length - 1; i >= 0; i--) {
          const pipe = sim.pipes[i];
          pipe.x -= speed * dt;

          const topH = pipe.gapY - pipe.gapHeight / 2;
          const bottomY = pipe.gapY + pipe.gapHeight / 2;

          // Score check
          if (!pipe.passed && pipe.x + PIPE_WIDTH < FAIRY_X) {
            pipe.passed = true;
            sim.gates += 1;
            sim.score += 1;
            setHudScore(sim.score);
            soundEngine.playPoint();
          }

          // Bonus Star check
          if (pipe.hasStar && !pipe.starCollected) {
            const starX = pipe.x + PIPE_WIDTH / 2;
            const starY = pipe.gapY;
            const dist = Math.hypot(FAIRY_X - starX, sim.fairyY - starY);
            if (dist < 28) {
              pipe.starCollected = true;
              sim.stars += 1;
              sim.score += 2;
              setHudScore(sim.score);
              setHudStars(sim.stars);
              soundEngine.playStar();
              spawnSparkles(starX, starY, 14, '#facc15');
            }
          }

          // Hitbox check (generous arcade hitbox)
          const hitX = FAIRY_X + 12 > pipe.x && FAIRY_X - 12 < pipe.x + PIPE_WIDTH;
          if (hitX && (sim.fairyY - 13 < topH || sim.fairyY + 13 > bottomY)) {
            crashed = true;
          }

          if (pipe.x + PIPE_WIDTH < -30) {
            sim.pipes.splice(i, 1);
          }
        }

        if (crashed) {
          stateRef.current = 'GAME_OVER';
          setGameState('GAME_OVER');
          soundEngine.playGameOver();
          spawnSparkles(FAIRY_X, sim.fairyY, 20, '#fb7185');
          const isNewBest = sim.score > bestScoreRef.current && sim.score > 0;
          setLastRunStats({
            score: sim.score,
            stars: sim.stars,
            gates: sim.gates,
            isNewBest,
          });
          onFinishRun(sim.score, sim.stars, sim.gates);
        }
      }

      // Update sparkles
      for (let i = sim.sparkles.length - 1; i >= 0; i--) {
        const sp = sim.sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) {
          sim.sparkles.splice(i, 1);
        }
      }

      // Render Frame
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        // Twilight Sky Gradient
        const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        sky.addColorStop(0, '#0f172a');
        sky.addColorStop(0.55, '#1e3a8a');
        sky.addColorStop(1, '#38bdf8');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Northern Lights Ribbon
        ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
        ctx.beginPath();
        ctx.moveTo(0, 110);
        for (let wx = 0; wx <= CANVAS_W; wx += 40) {
          ctx.lineTo(wx, 95 + Math.sin(wx * 0.012 + sim.scrollX * 0.004) * 24);
        }
        ctx.lineTo(CANVAS_W, 175);
        ctx.lineTo(0, 175);
        ctx.closePath();
        ctx.fill();

        // Moon
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(650, 74, 30, 0, Math.PI * 2);
        ctx.fill();

        // Parallax Snowy Hills
        ctx.fillStyle = '#bfdbfe';
        ctx.beginPath();
        ctx.moveTo(0, CANVAS_H - 36);
        for (let hx = 0; hx <= CANVAS_W + 40; hx += 40) {
          const offset = (hx + sim.scrollX * 0.25) * 0.015;
          ctx.lineTo(hx, CANVAS_H - 72 - Math.sin(offset) * 18);
        }
        ctx.lineTo(CANVAS_W, CANVAS_H - 36);
        ctx.closePath();
        ctx.fill();

        // Snowflakes
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (const s of sim.snow) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Pipes & Wish Stars
        for (const pipe of sim.pipes) {
          const topH = pipe.gapY - pipe.gapHeight / 2;
          const bottomY = pipe.gapY + pipe.gapHeight / 2;
          drawCandyPipe(ctx, pipe.x, topH, bottomY);

          if (pipe.hasStar && !pipe.starCollected) {
            const sx = pipe.x + PIPE_WIDTH / 2;
            const sy = pipe.gapY + Math.sin(now * 0.006 + pipe.x) * 5;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#1e1b2e';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
              const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
              const inner = outer + Math.PI / 5;
              ctx.lineTo(Math.cos(outer) * 12, Math.sin(outer) * 12);
              ctx.lineTo(Math.cos(inner) * 5.5, Math.sin(inner) * 5.5);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }

        // Sparkles
        for (const sp of sim.sparkles) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Ground Snow Bank
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, CANVAS_H - 36, CANVAS_W, 36);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(0, CANVAS_H - 14, CANVAS_W, 14);
        ctx.strokeStyle = '#1e1b2e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, CANVAS_H - 36);
        ctx.lineTo(CANVAS_W, CANVAS_H - 36);
        ctx.stroke();

        // Draw Player Fairy
        drawFairy(ctx, FAIRY_X, sim.fairyY, sim.fairyVy, sim.wingPhase, profileRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onFinishRun, spawnSparkles]);

  return (
    <div className="bg-white rounded-2xl cartoon-card-pink overflow-hidden">
      {/* Top Arcade HUD Bar */}
      <div className="glossy-pink-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#831843]">
        <div className="flex items-center gap-3 text-white">
          <h2 className="font-cartoon text-lg md:text-xl tracking-wide whitespace-nowrap">
            Fairly Christmas Dash
          </h2>
          <span className="text-xs font-bold text-pink-100 whitespace-nowrap">
            · {profile.playerName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Character Switch */}
          <div className="flex items-center bg-white/95 rounded-lg border-2 border-[#1e1b2e] p-0.5">
            <button
              type="button"
              onClick={() => onQuickSwitchFairy('cosmo')}
              className={`px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                profile.character === 'cosmo'
                  ? 'bg-emerald-400 text-[#1e1b2e]'
                  : 'text-slate-600 hover:text-[#1e1b2e]'
              }`}
            >
              Cosmo
            </button>
            <button
              type="button"
              onClick={() => onQuickSwitchFairy('wanda')}
              className={`px-2.5 py-1 rounded-md text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                profile.character === 'wanda'
                  ? 'bg-pink-400 text-[#1e1b2e]'
                  : 'text-slate-600 hover:text-[#1e1b2e]'
              }`}
            >
              Wanda
            </button>
          </div>

          {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
            <button
              type="button"
              onClick={togglePause}
              className="px-3 py-1.5 rounded-lg bg-amber-300 text-[#1e1b2e] border-2 border-[#1e1b2e] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              {gameState === 'PAUSED' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {gameState === 'PAUSED' ? 'Resume' : 'Pause'}
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Score Strip Above Canvas (unobtrusive HUD) */}
      <div className="bg-sky-50 border-b-2 border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-700">
        <div className="flex items-center gap-5">
          <div>
            Score: <span className="font-score text-base text-[#1e1b2e]">{hudScore}</span>
          </div>
          <div>
            Wish Stars: <span className="font-score text-base text-amber-600">{hudStars}</span>
          </div>
          <div>
            Your Best: <span className="font-score text-base text-pink-700">{Math.max(bestScore, hudScore)}</span>
          </div>
        </div>
        <div className="text-slate-500 whitespace-nowrap">
          Click, Tap, or Space to Flap · Collect Stars (+2)
        </div>
      </div>

      {/* Canvas Container */}
      <div className="relative bg-slate-900 select-none">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={(e) => {
            e.preventDefault();
            triggerFlap();
          }}
          className="w-full h-auto block cursor-pointer touch-manipulation"
        />

        {/* TITLE MENU OVERLAY */}
        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4 pointer-events-none">
            <div className="bg-white/95 rounded-2xl border-3 border-[#1e1b2e] shadow-[0_6px_0_#1e1b2e] p-5 max-w-sm w-full text-center pointer-events-auto">
              <h3 className="font-cartoon text-2xl text-[#1e1b2e]">
                Ready to Fly, {profile.character === 'cosmo' ? 'Cosmo' : 'Wanda'}?
              </h3>
              <p className="text-xs font-semibold text-slate-600 mt-1.5 leading-relaxed">
                Dodge candy-cane chimneys across Dimmsdale and grab Golden Wish Stars for +2 bonus points.
              </p>
              <div className="mt-4 flex flex-col sm:flex-row gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={startGame}
                  className="glossy-red-btn text-white font-cartoon text-base px-5 py-2.5 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Start Game
                </button>
                <button
                  type="button"
                  onClick={onOpenCustomize}
                  className="bg-sky-100 hover:bg-sky-200 text-[#1e1b2e] font-bold text-xs px-4 py-2.5 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Customize Fairy
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 bg-slate-950/55 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border-3 border-[#1e1b2e] shadow-[0_6px_0_#1e1b2e] p-5 max-w-xs w-full text-center">
              <h3 className="font-cartoon text-2xl text-[#1e1b2e]">Game Paused</h3>
              <p className="text-xs font-semibold text-slate-600 mt-1">
                Catch your breath in the snow!
              </p>
              <button
                type="button"
                onClick={togglePause}
                className="mt-4 w-full glossy-green-btn text-white font-cartoon text-base px-5 py-2.5 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Resume Flight
              </button>
            </div>
          </div>
        )}

        {/* GAME OVER OVERLAY */}
        {gameState === 'GAME_OVER' && lastRunStats && (
          <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border-3 border-[#1e1b2e] shadow-[0_6px_0_#1e1b2e] p-5 max-w-sm w-full text-center">
              {lastRunStats.isNewBest && (
                <p className="text-xs font-extrabold text-amber-600 mb-1">
                  New Personal High Score!
                </p>
              )}
              <h3 className="font-cartoon text-2xl text-[#1e1b2e]">Poof! Snow Crash!</h3>

              <div className="mt-3 grid grid-cols-3 gap-2 bg-sky-50 rounded-xl border-2 border-sky-200 p-3">
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Total Score</div>
                  <div className="font-score text-xl text-[#1e1b2e]">{lastRunStats.score}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Gates</div>
                  <div className="font-score text-xl text-emerald-700">{lastRunStats.gates}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Stars</div>
                  <div className="font-score text-xl text-amber-600">{lastRunStats.stars}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={startGame}
                  className="flex-1 glossy-red-btn text-white font-cartoon text-base px-4 py-2.5 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="bg-amber-200 hover:bg-amber-300 text-[#1e1b2e] font-bold text-xs px-4 py-2.5 rounded-xl border-2 border-[#1e1b2e] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  Leaderboard
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
