import { type Transition, type Variants } from 'framer-motion';

export const springPhysics: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 25,
  mass: 0.8
};

export const gentlePhysics: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 20
};

export const snappyPhysics: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 30
};

export const fadeInVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } }
};

export const scaleUpVariants: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1, transition: springPhysics },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
};

export const slideUpVariants: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: springPhysics },
  exit: { opacity: 0, y: -16, transition: { duration: 0.15 } }
};

export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02
    }
  }
};

export const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: springPhysics }
};
