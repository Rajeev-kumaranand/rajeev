import { useRef, useEffect } from 'react';
import styles from './NeonWaveCanvas.module.css';

const LAYER_1 = {
  amplitude: 40,
  frequency: 0.008,
  speed: 0.012,
  lineWidth: 3,
  color: '#8b5cf6',
  shadowBlur: 24,
  shadowColor: 'rgba(139, 92, 246, 0.8)',
  alpha: 0.6,
};

const LAYER_2 = {
  amplitude: 20,
  frequency: 0.012,
  speed: 0.018,
  lineWidth: 1.5,
  color: '#3b82f6',
  shadowBlur: 16,
  shadowColor: 'rgba(59, 130, 246, 0.7)',
  alpha: 0.4,
};

function drawLayer(ctx, canvas, layer, timeOffset) {
  ctx.beginPath();
  for (let x = 0; x <= canvas.width; x += 4) {
    const y =
      canvas.height * 0.6 +
      layer.amplitude * Math.sin(x * layer.frequency + timeOffset * layer.speed * 100);
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.strokeStyle = layer.color;
  ctx.lineWidth = layer.lineWidth;
  ctx.shadowBlur = layer.shadowBlur;
  ctx.shadowColor = layer.shadowColor;
  ctx.globalAlpha = layer.alpha;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function NeonWaveCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    let animationId;
    let timeOffset = 0;

    // Initialise particles
    const particleCount = window.innerWidth < 768 ? 40 : 80;
    const COLORS = ['139,92,246', '59,130,246', '6,182,212'];

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: 0.5 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      opacity: 0.05 + Math.random() * 0.13,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      angle: Math.random() * Math.PI * 2,
    }));

    function drawParticles() {
      for (const p of particles) {
        // Update
        p.angle += 0.008;
        p.x += p.vx + Math.sin(p.angle) * 0.1;
        p.y += p.vy + Math.cos(p.angle) * 0.1;

        // Edge wrapping
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
        ctx.fill();
      }
    }

    function render() {
      if (document.hidden) {
        animationId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      timeOffset += 0.01;

      drawLayer(ctx, canvas, LAYER_1, timeOffset);
      drawLayer(ctx, canvas, LAYER_2, timeOffset);
      drawParticles();

      animationId = requestAnimationFrame(render);
    }

    // Set initial canvas size from parent
    if (canvas.parentElement) {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    animationId = requestAnimationFrame(render);

    // ResizeObserver — updates canvas dimensions without restarting the loop
    const resizeObserver = new ResizeObserver(([entry]) => {
      canvas.width = entry.contentRect.width;
      canvas.height = entry.contentRect.height;
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} />;
}

export default NeonWaveCanvas;
