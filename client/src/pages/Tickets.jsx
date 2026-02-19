import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Layout from "../components/Layout";

const statusConfig = {
  open: { label: "Abierto", color: "#6366f1", bg: "#eef2ff" },
  in_progress: { label: "En progreso", color: "#d97706", bg: "#fef3c7" },
  waiting: { label: "En espera", color: "#71717a", bg: "#f4f4f5" },
  resolved: { label: "Resuelto", color: "#059669", bg: "#d1fae5" },
  closed: { label: "Cerrado", color: "#374151", bg: "#f3f4f6" },
};

const priorityConfig = {
  low: { label: "Baja", color: "#71717a", bg: "#f4f4f5", dot: "#a1a1aa" },
  medium: { label: "Media", color: "#d97706", bg: "#fef3c7", dot: "#f59e0b" },
  high: { label: "Alta", color: "#dc2626", bg: "#fee2e2", dot: "#ef4444" },
  critical: {
    label: "Crítica",
    color: "#7c3aed",
    bg: "#ede9fe",
    dot: "#8b5cf6",
  },
};

export default function Tickets() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [page, setPage] = useState(1);

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => (await api.get("/tickets")).data,
  });

  const { data: deptData } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });

  const [sortField, setSortField] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const tickets = ticketsData?.tickets || [];
  const departments = deptData?.departments || [];

  const filtered = useMemo(() => {
    let result = tickets.filter((t) => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase()))
        return false;
      if (filterStatus && t.status !== filterStatus) return false;
      if (filterPriority && t.priority !== filterPriority) return false;
      if (filterDept && t.department_id !== filterDept) return false;
      return true;
    });

    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    const statusOrder = {
      open: 5,
      in_progress: 4,
      waiting: 3,
      resolved: 2,
      closed: 1,
    };

    result.sort((a, b) => {
      let valA, valB;

      if (sortField === "priority") {
        valA = priorityOrder[a.priority] ?? 0;
        valB = priorityOrder[b.priority] ?? 0;
      } else if (sortField === "status") {
        valA = statusOrder[a.status] ?? 0;
        valB = statusOrder[b.status] ?? 0;
      } else if (sortField === "created_at") {
        valA = new Date(a.created_at);
        valB = new Date(b.created_at);
      } else {
        valA = a[sortField] ?? "";
        valB = b[sortField] ?? "";
      }

      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [
    tickets,
    search,
    filterStatus,
    filterPriority,
    filterDept,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  const resetFilters = () => {
    setSearch("");
    setFilterStatus("");
    setFilterPriority("");
    setFilterDept("");
    setPage(1);
  };

  const hasFilters = search || filterStatus || filterPriority || filterDept;

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        .tkt-row { transition: background 0.1s; cursor: pointer; }
        .tkt-row:hover { background: #fafafa; }
        .filter-select {
          padding: 6px 10px; border: 1px solid #e4e4e7; border-radius: 7px;
          font-size: 12px; color: #18181b; background: #fff; outline: none;
          font-family: 'DM Sans', sans-serif; cursor: pointer;
          transition: border-color 0.15s;
        }
        .filter-select:focus { border-color: #a1a1aa; }
      `}</style>

      <div
        style={{
          fontFamily: "'DM Sans', sans-serif",
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 18,
                fontWeight: 600,
                color: "#18181b",
              }}
            >
              Tickets
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#a1a1aa" }}>
              {filtered.length}{" "}
              {filtered.length === 1 ? "resultado" : "resultados"}
            </p>
          </div>
          <button
            onClick={() => navigate("/tickets/new")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              background: "#18181b",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 12.5,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <svg
              width="13"
              height="13"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Nuevo ticket
          </button>
        </div>

        {/* Filters bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
            flexWrap: "wrap",
          }}
        >
          {/* Search */}
          <div style={{ position: "relative", flex: "1", minWidth: 200 }}>
            <svg
              style={{
                position: "absolute",
                left: 9,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#a1a1aa",
              }}
              width="13"
              height="13"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Buscar tickets..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={{
                width: "100%",
                padding: "6px 10px 6px 28px",
                border: "1px solid #e4e4e7",
                borderRadius: 7,
                fontSize: 12,
                outline: "none",
                fontFamily: "'DM Sans', sans-serif",
                color: "#18181b",
                boxSizing: "border-box",
              }}
            />
          </div>

          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos los estados</option>
            {Object.entries(statusConfig).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={filterPriority}
            onChange={(e) => {
              setFilterPriority(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todas las prioridades</option>
            {Object.entries(priorityConfig).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          {user?.role !== "client" && (
            <select
              className="filter-select"
              value={filterDept}
              onChange={(e) => {
                setFilterDept(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todos los departamentos</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          <select
            className="filter-select"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={5}>5 por página</option>
            <option value={10}>10 por página</option>
            <option value={20}>20 por página</option>
            <option value={50}>50 por página</option>
          </select>

          {hasFilters && (
            <button
              onClick={resetFilters}
              style={{
                padding: "6px 10px",
                border: "1px solid #e4e4e7",
                borderRadius: 7,
                fontSize: 12,
                color: "#71717a",
                background: "#fff",
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Table */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #e4e4e7",
            borderRadius: 12,
            overflow: "hidden",
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Head */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "90px 1fr 120px 100px 140px 110px",
              padding: "8px 16px",
              borderBottom: "1px solid #f4f4f5",
              background: "#fafafa",
            }}
          >
            {[
              { label: "ID", field: null },
              { label: "Título", field: "title" },
              { label: "Estado", field: "status" },
              { label: "Prioridad", field: "priority" },
              { label: "Asignado", field: "assigned_to_name" },
              { label: "Fecha", field: "created_at" },
            ].map(({ label, field }) => (
              <div
                key={label}
                onClick={() => field && handleSort(field)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  cursor: field ? "pointer" : "default",
                  userSelect: "none",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: sortField === field ? "#18181b" : "#a1a1aa",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {label}
                </span>
                {field && (
                  <span
                    style={{ display: "flex", flexDirection: "column", gap: 1 }}
                  >
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 8 8"
                      fill={
                        sortField === field && sortDir === "asc"
                          ? "#18181b"
                          : "#d4d4d8"
                      }
                    >
                      <path d="M4 1L7 5H1L4 1Z" />
                    </svg>
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 8 8"
                      fill={
                        sortField === field && sortDir === "desc"
                          ? "#18181b"
                          : "#d4d4d8"
                      }
                    >
                      <path d="M4 7L1 3H7L4 7Z" />
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Rows */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {isLoading ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 40,
                  color: "#a1a1aa",
                  fontSize: 13,
                }}
              >
                Cargando...
              </div>
            ) : paginated.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 48,
                  color: "#a1a1aa",
                }}
              >
                <svg
                  width="32"
                  height="32"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style={{ marginBottom: 8, opacity: 0.4 }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                <p style={{ margin: 0, fontSize: 13 }}>
                  Sin tickets encontrados
                </p>
              </div>
            ) : (
              paginated.map((t, i) => {
                const sc = statusConfig[t.status] || statusConfig.open;
                const pc = priorityConfig[t.priority] || priorityConfig.medium;
                return (
                  <div
                    key={t.id}
                    className="tkt-row"
                    onClick={() => navigate(`/tickets/${t.id}`)}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "90px 1fr 120px 100px 140px 110px",
                      padding: "10px 16px",
                      borderBottom:
                        i < paginated.length - 1 ? "1px solid #f9f9f9" : "none",
                      alignItems: "center",
                    }}
                  >
                    {/* ID */}
                    <span
                      style={{
                        fontSize: 11.5,
                        color: "#a1a1aa",
                        fontFamily: "monospace",
                      }}
                    >
                      #{t.id.slice(0, 8).toUpperCase()}
                    </span>

                    {/* Título */}
                    <div style={{ minWidth: 0, paddingRight: 12 }}>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 13,
                          fontWeight: 500,
                          color: "#18181b",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.title}
                      </p>
                      {t.department_name && (
                        <p
                          style={{
                            margin: "1px 0 0",
                            fontSize: 11,
                            color: "#a1a1aa",
                          }}
                        >
                          {t.department_name}
                        </p>
                      )}
                    </div>

                    {/* Estado */}
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 500,
                        padding: "3px 8px",
                        borderRadius: 99,
                        background: sc.bg,
                        color: sc.color,
                        width: "fit-content",
                      }}
                    >
                      {sc.label}
                    </span>

                    {/* Prioridad */}
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        fontSize: 12,
                        color: pc.color,
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: pc.dot,
                          flexShrink: 0,
                        }}
                      />
                      {pc.label}
                    </span>

                    {/* Asignado */}
                    <span
                      style={{
                        fontSize: 12,
                        color: t.assigned_to_name ? "#18181b" : "#a1a1aa",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t.assigned_to_name || "—"}
                    </span>

                    {/* Fecha */}
                    <span style={{ fontSize: 11.5, color: "#a1a1aa" }}>
                      {new Date(t.created_at).toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 16px",
                borderTop: "1px solid #f4f4f5",
              }}
            >
              <span style={{ fontSize: 12, color: "#a1a1aa" }}>
                Página {page} de {totalPages} · {filtered.length} tickets
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      border: "1px solid",
                      borderColor: page === i + 1 ? "#18181b" : "#e4e4e7",
                      background: page === i + 1 ? "#18181b" : "#fff",
                      color: page === i + 1 ? "#fff" : "#71717a",
                      fontSize: 12,
                      cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
