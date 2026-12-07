import React from "react";

export function MetricSkeleton({ count = 4 }) {
  return (
    <div className={`kpi-grid ${count === 5 ? "kpi-grid-5" : "kpi-grid-4"}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div className="kpi-card" key={i}>
          <div className="skeleton-bar" style={{ width: "55%", height: 12 }} />
          <div className="skeleton-bar" style={{ width: "35%", height: 28, marginTop: 6 }} />
          <div className="skeleton-bar" style={{ width: "70%", height: 10, marginTop: 4 }} />
        </div>
      ))}
    </div>
  );
}

export function ListRowSkeleton({ count = 4 }) {
  return (
    <div className="saas-card" style={{ padding: 0, overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "14px 18px",
            borderBottom: i === count - 1 ? "none" : "1px solid var(--border-subtle)"
          }}
        >
          <div style={{ flex: 1 }}>
            <div className="skeleton-bar" style={{ width: "42%", height: 14, marginBottom: 8 }} />
            <div className="skeleton-bar" style={{ width: "26%", height: 11 }} />
          </div>
          <div className="skeleton-bar" style={{ width: 84, height: 24, borderRadius: 999 }} />
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div className="saas-card" key={i}>
          <div className="skeleton-bar" style={{ width: 40, height: 40, borderRadius: "50%", marginBottom: 14 }} />
          <div className="skeleton-bar" style={{ width: "60%", height: 15, marginBottom: 8 }} />
          <div className="skeleton-bar" style={{ width: "80%", height: 12 }} />
        </div>
      ))}
    </div>
  );
}

export default ListRowSkeleton;
