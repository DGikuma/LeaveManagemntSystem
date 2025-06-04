"use client";
import { motion } from "framer-motion";
import "../../styles/globals.css" // Import the global CSS file

const spinnerVariants = {
  animateClockwise: {
    rotate: 360,
    transition: { duration: 4, repeat: Infinity, ease: "linear" },
  },
  animateCounterClockwise: {
    rotate: -360,
    transition: { duration: 6, repeat: Infinity, ease: "linear" },
  },
};

export default function SystemPageLoader() {
  return (
    <div className="loader-overlay">
      <div className="pulse-glow" />

      {/* Rings */}
      <motion.div
        className="ring ring1"
        variants={spinnerVariants}
        animate="animateClockwise"
      >
        <div className="border-ring ring-blue-purple" />
      </motion.div>

      <motion.div
        className="ring ring2"
        variants={spinnerVariants}
        animate="animateCounterClockwise"
      >
        <div className="border-ring ring-purple-teal" />
      </motion.div>

      <motion.div
        className="ring ring3"
        variants={spinnerVariants}
        animate="animateClockwise"
      >
        <div className="border-ring ring-teal-blue" />
      </motion.div>

      {/* Dots */}
      <div className="dot-container">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="bounce-dot"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      <motion.p
        className="loader-text"
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.8, repeat: Infinity, repeatType: "reverse" }}
      >
        Initializing System...
      </motion.p>
    </div>
  );
}
