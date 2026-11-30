import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function SectionReveal({ children, className = '', delay = 0, once = true }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -80px 0px' },
    );

    const el = ref.current;
    if (el) observer.observe(el);
    return () => {
      if (el) observer.unobserve(el);
    };
  }, [once, delay]);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={reduceMotion || isVisible ? { opacity: 1, y: 0 } : { opacity: 1, y: 12 }}
      transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}
