import { motion, useReducedMotion } from 'framer-motion';

export default function GlassCard({ children, className = '', hoverable = true, padding = 'p-6' }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={hoverable && !reduceMotion ? { y: -4, shadow: '0 20px 40px -12px rgba(16, 42, 67, 0.15)' } : undefined}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      className={`glass rounded-3xl ${padding} ${className} smooth-transition`}
    >
      {children}
    </motion.div>
  );
}
