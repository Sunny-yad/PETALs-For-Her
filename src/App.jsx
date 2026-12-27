
import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const startTimeRef = useRef(0);
  const roseActiveRef = useRef(false);
  const timeoutRef = useRef(null);

  const [stage, setStage] = useState("intro");

  // Draw one natural rose petal
  const drawPetal = (ctx, length, width, color1, color2) => {
    const gradient = ctx.createLinearGradient(
      -width / 2, -length, width / 2, 0
    );

    gradient.addColorStop(0, color1);
    gradient.addColorStop(0.55, color2);
    gradient.addColorStop(1, "#650018");

    ctx.beginPath();
    ctx.moveTo(0, 0);

    ctx.bezierCurveTo(
      -width * 0.9, -length * 0.25,
      -width * 0.8, -length * 0.85,
      0, -length
    );

    ctx.bezierCurveTo(
      width * 0.8, -length * 0.85,
      width * 0.9, -length * 0.25,
      0, 0
    );

    ctx.fillStyle = gradient;
    ctx.shadowColor = "#ff174f";
    ctx.shadowBlur = 14;
    ctx.fill();

    ctx.shadowBlur = 0;

    // Petal highlight
    ctx.beginPath();
    ctx.moveTo(0, -length * 0.12);
    ctx.quadraticCurveTo(
      -width * 0.18, -length * 0.55,
      0, -length * 0.82
    );

    ctx.strokeStyle = "rgba(255,190,205,0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };

  // Draw a natural leaf
  const drawLeaf = (ctx, direction, size) => {
    ctx.save();
    ctx.rotate(direction);

    const gradient = ctx.createLinearGradient(0, 0, size, -size * 0.4);
    gradient.addColorStop(0, "#174d29");
    gradient.addColorStop(0.5, "#45a85c");
    gradient.addColorStop(1, "#9ad982");

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      size * 0.3, -size * 0.65,
      size * 0.9, -size * 0.65,
      size, -size * 0.2
    );
    ctx.bezierCurveTo(
      size * 0.75, size * 0.2,
      size * 0.25, size * 0.25,
      0, 0
    );

    ctx.fillStyle = gradient;
    ctx.shadowColor = "#35a853";
    ctx.shadowBlur = 12;
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.45, -size * 0.15, size, -size * 0.2);
    ctx.strokeStyle = "rgba(200,255,190,0.5)";
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.restore();
  };

  // Draw the complete rose
  const drawRose = (ctx, x, y, radius, progress) => {
    const bloom = Math.min(1, Math.max(0, progress));

    // Stem
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + radius * 0.35);
    ctx.bezierCurveTo(
      x - radius * 0.12, y + radius * 1.1,
      x + radius * 0.12, y + radius * 1.8,
      x, y + radius * 2.3
    );

    ctx.strokeStyle = "#318449";
    ctx.lineWidth = radius * 0.075;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();

    // Leaves
    ctx.save();
    ctx.translate(x - radius * 0.03, y + radius * 1.15);
    drawLeaf(ctx, -0.4, radius * 0.8);
    ctx.restore();

    ctx.save();
    ctx.translate(x + radius * 0.04, y + radius * 1.65);
    ctx.rotate(Math.PI);
    drawLeaf(ctx, -0.35, radius * 0.72);
    ctx.restore();

    // Rose flower glow
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(bloom, bloom);

    const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, radius * 1.5);
    glow.addColorStop(0, "rgba(255,30,90,0.20)");
    glow.addColorStop(1, "rgba(255,30,90,0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Outer petals
    const layers = [
      {
        count: 9,
        length: radius,
        width: radius * 0.64,
        distance: radius * 0.12,
        colors: ["#ff7197", "#c4003d"]
      },
      {
        count: 8,
        length: radius * 0.77,
        width: radius * 0.56,
        distance: radius * 0.06,
        colors: ["#ff91ae", "#ed174e"]
      },
      {
        count: 7,
        length: radius * 0.56,
        width: radius * 0.43,
        distance: radius * 0.02,
        colors: ["#ff789d", "#a90036"]
      },
      {
        count: 6,
        length: radius * 0.36,
        width: radius * 0.31,
        distance: 0,
        colors: ["#ffb0c4", "#db164c"]
      }
    ];

    layers.forEach((layer, layerIndex) => {
      const layerProgress = Math.min(
        1,
        Math.max(0, (bloom - layerIndex * 0.12) / 0.65)
      );

      ctx.save();
      ctx.scale(layerProgress, layerProgress);

      for (let i = 0; i < layer.count; i++) {
        ctx.save();

        const angle =
          (i / layer.count) * Math.PI * 2 +
          layerIndex * 0.35;

        ctx.rotate(angle);
        ctx.translate(0, layer.distance);

        drawPetal(
          ctx,
          layer.length,
          layer.width,
          layer.colors[0],
          layer.colors[1]
        );

        ctx.restore();
      }

      ctx.restore();
    });

    // Rose center
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.13, 0, Math.PI * 2);

    const center = ctx.createRadialGradient(
      -radius * 0.04, -radius * 0.04, 1,
      0, 0, radius * 0.15
    );

    center.addColorStop(0, "#ffb1c6");
    center.addColorStop(0.5, "#e81750");
    center.addColorStop(1, "#700020");

    ctx.fillStyle = center;
    ctx.fill();

    ctx.restore();
  };

  // Start surprise
  const createRose = () => {
    startTimeRef.current = performance.now();
    roseActiveRef.current = true;

    setStage("assembling");

    if (audioRef.current) {
      audioRef.current.volume = 0.35;
      audioRef.current.currentTime = 0;

      audioRef.current.play().catch(() => {
        console.log("Music could not be played.");
      });
    }

    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setStage("bloomed");
    }, 9500);
  };

  // Canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationId;

    const ambient = Array.from({ length: 100 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.3 + 0.08,
      alpha: Math.random() * 0.5
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const animate = (time) => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      // Floating background particles
      ambient.forEach((p) => {
        p.y -= p.speed;
        p.x += Math.sin(time * 0.0005 + p.y) * 0.12;

        if (p.y < 0) {
          p.y = h;
          p.x = Math.random() * w;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = "#ff9fbd";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      // Rose animation
      if (roseActiveRef.current) {
        const elapsed = time - startTimeRef.current;
        const progress = Math.min(elapsed / 7500, 1);

        const eased = 1 - Math.pow(1 - progress, 3);

        const radius = Math.min(w * 0.28, h * 0.19, 145);

        const centerX = w / 2;
        const centerY = h * 0.37;

        drawRose(ctx, centerX, centerY, radius, eased);
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <main className="app">
      <canvas ref={canvasRef} className="particle-canvas" />

      <audio
        ref={audioRef}
        src="/music.mp3"
        loop
        preload="auto"
      />

      {stage === "intro" && (
        <section className="content">
          <span className="eyebrow">A LITTLE SURPRISE FOR</span>

          <h1>
            Sneha <span>♡</span>
          </h1>

          <p>I made something special for you...</p>

          <button className="magic-btn" onClick={createRose}>
            Open Your Surprise 🌹
          </button>

          <div className="footer">MADE WITH EFFORTS ✦</div>
        </section>
      )}


      {stage === "bloomed" && (
        <section className="message final-message">
          <h2>For You, Sneha ♡</h2>

          <p>
            Just like this rose, may your life always
            be filled with love, happiness and
            beautiful moments.
          </p>

          <span>Made By a Boring engineer....</span>
        </section>
      )}
    </main>
  );
}

export default App;
