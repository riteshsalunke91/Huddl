import React from "react";
import EmptyState from "./EmptyState.jsx";
import { ListRowSkeleton } from "./LoadingSkeleton.jsx";

export default function DataTable({
  columns,
  data,
  loading = false,
  rowKey = (row, idx) => row.id ?? idx,
  onRowClick,
  emptyTitle = "No records found",
  emptySubtitle = "There are no items matching the current filters.",
  emptyIcon = "inbox"
}) {
  if (loading) {
    return <ListRowSkeleton count={5} />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="saas-card">
        <EmptyState icon={emptyIcon} title={emptyTitle} subtitle={emptySubtitle} />
      </div>
    );
  }

  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.headerStyle}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={rowKey(row, idx)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={onRowClick ? { cursor: "pointer" } : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} style={col.cellStyle}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
