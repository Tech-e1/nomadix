"use client";

import React from "react";

const NomadixLogo = ({ size = "medium", className = "" }: { size?: "small" | "medium" | "large"; className?: string }) => {
  const sizeClasses = {
    small: "h-10 w-10",
    medium: "h-12 w-12",
    large: "h-16 w-16",
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      className={`${sizeClasses[size]} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="nomadix-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      {/* Outer compass circle */}
      <circle cx="16" cy="16" r="13" stroke="url(#nomadix-gradient)" fill="none" />
      {/* Inner location pin */}
      <path d="M16 9c-2.5 0-4.5 2-4.5 4.5s2 8.5 4.5 8.5 4.5-8.5 4.5-8.5S18.5 9 16 9Z" fill="url(#nomadix-gradient)" />
      {/* Pin head dot */}
      <circle cx="16" cy="13.5" r="1.5" fill="url(#nomadix-gradient)" />
      {/* Directional N */}
      <path d="M16 4v4" stroke="url(#nomadix-gradient)" />
      <path d="M14 8l2 2 2-2" stroke="url(#nomadix-gradient)" />
    </svg>
  );
};

export default NomadixLogo;
