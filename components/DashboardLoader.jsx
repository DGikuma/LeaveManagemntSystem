import React from 'react';

export default function DashboardLoader() {
  return (
    <div
      className="dashboard-loader"
      role="alert"
      aria-busy="true"
      aria-live="polite"
    >
      <svg
        className="spinner"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle
          className="ring ring-1"
          cx="50"
          cy="50"
          r="40"
          stroke="#3b82f6"
          strokeWidth="5"
          fill="none"
        />
        <circle
          className="ring ring-2"
          cx="50"
          cy="50"
          r="30"
          stroke="#10b981"
          strokeWidth="5"
          fill="none"
        />
        <circle
          className="ring ring-3"
          cx="50"
          cy="50"
          r="20"
          stroke="#f97316"
          strokeWidth="5"
          fill="none"
        />
      </svg>
     
        <div className="dot-container">
            {[0, 1, 2, 3, 4].map((i) => (
            <span
                key={i}
                className="bounce-dot"
                style={{ animationDelay: `${i * 0.15}s` }}
            />
            ))}
        </div>
        
    </div>
  );
}
