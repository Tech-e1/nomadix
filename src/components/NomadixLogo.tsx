"use client";

import React from 'react';

const NomadixLogo = ({ size = "medium", className = "" }: { size?: "small" | "medium" | "large"; className?: string }) => {
  // Base64 encoded resized version of the Nomadix logo
  const logoBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAAsTAAALEwEAmpwYAAAA+UlEQVR4nO2WwQrCMBBE38zUQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQkQAAAAAElFTkSuQmCC";

  const sizeClasses = {
    small: "h-10 w-10",
    medium: "h-12 w-12",
    large: "h-16 w-16"
  };

  return (
    <img
      src={logoBase64}
      alt="Nomadix Logo"
      className={`${sizeClasses[size]} ${className} object-contain`}
    />
  );
};

export default NomadixLogo;