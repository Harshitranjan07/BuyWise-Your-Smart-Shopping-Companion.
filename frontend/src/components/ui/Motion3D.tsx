import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function PageTransition3D({
  routeKey,
  children,
}: {
  routeKey: string;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div>{children}</div>;
  }

  return (
    <div className="[perspective:1400px]">
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 10, rotateX: 3.5 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'top center' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function HeroReveal3D({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div>{children}</div>;
  }

  return (
    <div className="[perspective:1100px]">
      <motion.div
        initial={{ opacity: 0, y: 12, rotateX: 5 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.36, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'center top' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function Card3DWrapper({
  children,
  index = 0,
  className = '',
}: {
  children: React.ReactNode;
  index?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`[perspective:900px] ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 14, rotateX: 6, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        whileHover={{ y: -3, rotateX: 1.5, rotateY: -1.5 }}
        transition={{
          duration: 0.32,
          delay: Math.min(index * 0.04, 0.24),
          ease: [0.22, 1, 0.36, 1],
        }}
        className="h-full [transform-style:preserve-3d]"
      >
        {children}
      </motion.div>
    </div>
  );
}
