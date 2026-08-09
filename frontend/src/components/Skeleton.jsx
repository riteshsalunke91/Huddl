import React from 'react'

export function ListRowSkeleton({ count = 3 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div className="list-row skeleton-row" key={i}>
          <div>
            <div className="skeleton-bar" style={{ width: 160, height: 14, marginBottom: 6 }} />
            <div className="skeleton-bar" style={{ width: 110, height: 11 }} />
          </div>
          <div className="skeleton-bar" style={{ width: 70, height: 22, borderRadius: 3 }} />
        </div>
      ))}
    </>
  )
}

export function MetricSkeleton({ count = 4 }) {
  return (
    <div className="metric-row">
      {Array.from({ length: count }).map((_, i) => (
        <div className="metric-card" key={i}>
          <div className="skeleton-bar" style={{ width: 70, height: 10, marginBottom: 8 }} />
          <div className="skeleton-bar" style={{ width: 40, height: 22 }} />
        </div>
      ))}
    </div>
  )
}