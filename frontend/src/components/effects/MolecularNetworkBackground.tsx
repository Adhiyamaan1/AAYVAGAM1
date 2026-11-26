import React, { useEffect, useRef } from 'react';

interface NetworkProps {
  density?: 'low' | 'medium' | 'high';
  opacity?: number;
  className?: string;
}

export const MolecularNetworkBackground: React.FC<NetworkProps> = ({
  density = 'medium',
  opacity = 0.45,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const nodeCount = density === 'low' ? 22 : density === 'high' ? 55 : 36;
    const maxDist = density === 'low' ? 140 : 160;

    interface Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      depth: number;
      pulse: number;
      pulseSpeed: number;
      color: string;
    }

    const palette = ['#0B8F68', '#10B981', '#34D399', '#06B6D4', '#6EE7B7'];

    const nodes: Node[] = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: 2 + Math.random() * 3.5,
      depth: 0.4 + Math.random() * 0.6,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    let mouseX = -1000;
    let mouseY = -1000;

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', onResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Update & draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * n.depth;
        n.y += n.vy * n.depth;
        n.pulse += n.pulseSpeed;

        // Wrap around bounds
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;

        // Subtle gentle mouse attraction
        const dxM = mouseX - n.x;
        const dyM = mouseY - n.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 180 && distM > 10) {
          n.x += (dxM / distM) * 0.35;
          n.y += (dyM / distM) * 0.35;
        }

        // Draw connections
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dist = Math.hypot(n.x - n2.x, n.y - n2.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.28 * n.depth;
            ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
            ctx.lineWidth = 0.8 * n.depth;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.stroke();

            // Traveling light pulse packet
            if (dist < maxDist * 0.7 && Math.sin(n.pulse + i) > 0.8) {
              const t = (Math.sin(n.pulse * 1.5) + 1) / 2;
              const px = n.x + (n2.x - n.x) * t;
              const py = n.y + (n2.y - n.y) * t;
              ctx.fillStyle = `rgba(52, 211, 153, ${alpha * 1.6})`;
              ctx.beginPath();
              ctx.arc(px, py, 1.4 * n.depth, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Draw node sphere
        const currentR = n.radius + Math.sin(n.pulse) * 0.8;
        ctx.fillStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = 8 * n.depth;
        ctx.beginPath();
        ctx.arc(n.x, n.y, currentR * n.depth, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      style={{ opacity }}
      className={`absolute inset-0 pointer-events-none select-none z-0 ${className}`}
      aria-hidden="true"
    />
  );
};
