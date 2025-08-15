
import React from 'react';

const Logo = () => (
  <svg 
    width="40" 
    height="40" 
    viewBox="0 0 40 40" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Ganbatte Logo"
    role="img"
    className="ganbatte-logo" // Class for animation targeting
  >
    {/* Sunrays group - will be animated to appear */}
    <g className="ganbatte-logo__rays">
      {/* Top ray */}
      <path d="M20 15 V 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Top-right ray */}
      <path d="M27.07 17.93 L31.5 13.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Top-left ray */}
      <path d="M12.93 17.93 L8.5 13.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    
    {/* The sun, a semicircle that will rise from behind the horizon */}
    <path 
      d="M10 25 A 10 10 0 0 1 30 25" 
      className="ganbatte-logo__sun"
      stroke="currentColor" 
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
    
    {/* The horizon line. It is drawn last to appear on top and mask the sun */}
    <path 
      d="M2 25 H38"
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round"
    />
  </svg>
);

export default Logo;
