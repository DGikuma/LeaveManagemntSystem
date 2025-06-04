import React from 'react';

const AnimatedWaves = () => {
  return (
    <div className="wave-container">
      <svg className="wave" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wave1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F2027" />
            <stop offset="50%" stopColor="#2C5364" />
            <stop offset="100%" stopColor="#203A43" />
          </linearGradient>

          <linearGradient id="wave2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1f4037" />
            <stop offset="100%" stopColor="#99f2c8" />
          </linearGradient>

          <linearGradient id="wave3" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2b5876" />
            <stop offset="100%" stopColor="#4e4376" />
          </linearGradient>
        </defs>

        {/* Back layer */}
        <path
          className="wave-layer wave1"
          fill="url(#wave1)"
          d="M0,160 C240,200 480,120 720,160 C960,200 1200,120 1440,160 L1440,320 L0,320 Z"
        />

        {/* Middle layer */}
        <path
          className="wave-layer wave2"
          fill="url(#wave2)"
          d="M0,200 C240,160 480,240 720,200 C960,160 1200,240 1440,200 L1440,320 L0,320 Z"
        />

        {/* Top layer */}
        <path
          className="wave-layer wave3"
          fill="url(#wave3)"
          d="M0,240 C240,280 480,200 720,240 C960,280 1200,200 1440,240 L1440,320 L0,320 Z"
        />
      </svg>
    </div>
  );
};

export default AnimatedWaves;
