import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface Leaf {
  id: number;
  left: string;
  animationDelay: string;
  animationDuration: string;
}

export default function BackgroundAnimation() {
  const [leaves, setLeaves] = useState<Leaf[]>([]);

  useEffect(() => {
    const generatedLeaves: Leaf[] = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 5}s`,
      animationDuration: `${6 + Math.random() * 4}s`, // 6-10 seconds
    }));
    
    setLeaves(generatedLeaves);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          className="leaf absolute w-3 h-3 bg-accent/60 rounded-full"
          style={{
            left: leaf.left,
            top: '-10px',
            borderRadius: '0 100% 0 100%',
          }}
          animate={{
            y: ['0vh', '110vh'],
            rotate: [0, 360],
            opacity: [0, 0.7, 1, 1, 0.7, 0],
          }}
          transition={{
            duration: parseFloat(leaf.animationDuration),
            delay: parseFloat(leaf.animationDelay),
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
      
      {/* Additional floating particles */}
      {Array.from({ length: 6 }, (_, i) => (
        <motion.div
          key={`particle-${i}`}
          className="absolute w-1 h-1 bg-accent/30 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 4 + Math.random() * 2,
            delay: Math.random() * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
