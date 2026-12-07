import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Info, Users } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { CardGridSkeleton } from "../../components/LoadingSkeleton.jsx";
import { employeeService, extractErrorMessage } from "../../api/services";
import { useToast } from "../../context/ToastContext.jsx";

export default function HrDepartments() {
  const toast = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    employeeService
      .listMyTeam()
      .then((res) => setEmployees(res.data || []))
      .catch((err) => toast?.error(extractErrorMessage(err, "Could not load team departments")))
      .finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => {
    const map = new Map();
    employees.forEach((emp) => {
      const dept = emp.destination && emp.destination.trim() ? emp.destination.trim() : "General / Unassigned";
      if (!map.has(dept)) map.set(dept, []);
      map.get(dept).push(emp);
    });
    return Array.from(map.entries()).map(([name, members]) => ({
      name,
      members,
      activeCount: members.filter((m) => m.status === "ACTIVE").length
    }));
  }, [employees]);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Organization Structure</span>
          <h1 className="page-title">Departments &amp; Designations</h1>
          <p className="page-subtitle">
            Live grouping of your organization based on each employee's current designation/department field.
          </p>
        </div>

        <div className="page-actions">
          <Link to="/hr/employees" className="btn primary">
            <Users size={15} /> Manage Employees
          </Link>
        </div>
      </div>

      <div className="alert-banner info" style={{ marginBottom: 20 }}>
        <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Backend Integration Note:</strong> Dedicated department CRUD endpoints (
          <code>GET/POST/PATCH/DELETE /api/departments</code>) and updating{" "}
          <code>Employee.destination</code> do not yet exist in the Spring Boot backend. Below is the live grouping from{" "}
          <code>GET /api/employees</code>.
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : groups.length === 0 ? (
        <div className="saas-card">
          <EmptyState
            icon="users"
            title="No department groups yet"
            subtitle="Invite employees in the Employee Directory to view departmental organization."
            action={
              <Link to="/hr/employees?invite=1" className="btn primary sm">
                Add Employee
              </Link>
            }
          />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {groups.map((dept) => (
            <div className="saas-card" key={dept.name}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "var(--radius-md)",
                      background: "var(--brand-primary-soft)",
                      color: "var(--brand-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    <Building2 size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{dept.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {dept.members.length} member{dept.members.length !== 1 ? "s" : ""} · {dept.activeCount} active
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {dept.members.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 10px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--border-subtle)"
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                      <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{m.email}</div>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
