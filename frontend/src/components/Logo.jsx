import React from "react";

export default function Logo({ size = 26, light = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        fill={light ? "#6366f1" : "#4f46e5"}
      />
      <path
        d="M10 9.5V22.5M22 9.5V22.5M10 16H22"
        stroke="#ffffff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.2" fill="#c7d2fe" />
    </svg>
  );
}
