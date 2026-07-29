import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Hexagon } from 'lucide-react';

/**
 * AnimatedBackground renders the provided medical background image 
 * and overlays an HTML5 canvas drawing a rotating 3D DNA helix 
 * alongside floating molecular structures.
 */
export default function AnimatedBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    
    const setSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    setSize();
    window.addEventListener('resize', setSize);

    // DNA properties
    const numPoints = 80;
    const radius = 60;
    const ySpacing = 15;
    const frequency = 0.1;
    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      
      const centerX = width * 0.75; // Position on the right side
      const startY = (height - (numPoints * ySpacing)) / 2;
      
      time += 0.02;

      // Draw DNA strands
      for (let i = 0; i < numPoints; i++) {
        const y = startY + i * ySpacing;
        
        // Calculate X and Z positions using sin/cos for 3D rotation
        const phase = i * frequency + time;
        const x1 = centerX + Math.sin(phase) * radius;
        const z1 = Math.cos(phase);
        
        const x2 = centerX + Math.sin(phase + Math.PI) * radius;
        const z2 = Math.cos(phase + Math.PI);

        // Calculate size based on Z depth
        const scale1 = (z1 + 2) / 3;
        const scale2 = (z2 + 2) / 3;
        const size1 = 4 * scale1;
        const size2 = 4 * scale2;
        
        // Calculate opacity based on Z depth
        const alpha1 = 0.2 + ((z1 + 1) / 2) * 0.6;
        const alpha2 = 0.2 + ((z2 + 1) / 2) * 0.6;

        // Draw connections (rungs) only if z is positive to simulate depth sorting simply
        if (i % 3 === 0) {
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.strokeStyle = `rgba(160, 180, 220, ${Math.min(alpha1, alpha2) * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Draw the backbone nodes (only if they are "in front" for basic depth sorting)
        // Strand 1
        ctx.beginPath();
        ctx.arc(x1, y, size1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(160, 200, 255, ${alpha1})`;
        ctx.fill();

        // Strand 2
        ctx.beginPath();
        ctx.arc(x2, y, size2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(130, 220, 200, ${alpha2})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', setSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Floating molecules configuration
  const molecules = Array.from({ length: 8 }).map((_, i) => ({
    id: i,
    size: 20 + Math.random() * 40,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: 15 + Math.random() * 20,
    delay: Math.random() * 10
  }));

  return (
    <div className="fixed inset-0 w-full h-full -z-10 bg-[#061122]">
      {/* Base Image Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-screen"
        style={{ backgroundImage: "url('/main-bg.jpg')" }}
      />
      
      {/* Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{ 
          backgroundImage: 'linear-gradient(rgba(100,150,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(100,150,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px' 
        }} 
      />

      {/* Floating SVG Molecules */}
      {molecules.map((mol) => (
        <motion.div
          key={mol.id}
          className="absolute text-accent/20"
          initial={{ x: `${mol.x}vw`, y: `${mol.y}vh`, rotate: 0, opacity: 0 }}
          animate={{ 
            x: [`${mol.x}vw`, `${(mol.x + 20) % 100}vw`, `${(mol.x - 10) % 100}vw`, `${mol.x}vw`],
            y: [`${mol.y}vh`, `${(mol.y - 20) % 100}vh`, `${(mol.y + 10) % 100}vh`, `${mol.y}vh`],
            rotate: [0, 90, 180, 360],
            opacity: [0.1, 0.4, 0.1]
          }}
          transition={{ 
            duration: mol.duration,
            repeat: Infinity,
            ease: "linear",
            delay: mol.delay
          }}
        >
          <Hexagon size={mol.size} />
        </motion.div>
      ))}

      {/* HTML5 Canvas for DNA Animation */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 pointer-events-none"
      />
      
      {/* Vignette Overlay for depth */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#061122]/50 to-[#061122]" />
    </div>
  );
}
