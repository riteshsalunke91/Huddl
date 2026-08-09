import React from 'react'

export default function Logo({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="9" r="5" fill="var(--brass-soft)" stroke="var(--brass)" strokeWidth="1.4" />
      <circle cx="16" cy="9" r="5" fill="var(--green-soft)" stroke="var(--green)" strokeWidth="1.4" />
      <circle cx="12" cy="16" r="5" fill="var(--brick-soft)" stroke="var(--brick)" strokeWidth="1.4" />
    </svg>
  )
}
