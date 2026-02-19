import { useQuery } from "@tanstack/react-query";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Layout from "../components/Layout";

const priorityConfig = {
  low: { label: "Baja", color: "#a1a1aa", bg: "#f4f4f5" },
  medium: { label: "Media", color: "#d97706", bg: "#fef3c7" },
  high: { label: "Alta", color: "#dc2626", bg: "#fee2e2" },
  critical: { label: "Crítica", color: "#7c3aed", bg: "#ede9fe" },
};

const statusConfig = {
  open: { label: "Abierto", color: "#6366f1" },
  in_progress: { label: "En progreso", color: "#f59e0b" },
  waiting: { label: "En espera", color: "#a1a1aa" },
  resolved: { label: "Resuelto", color: "#10b981" },
  closed: { label: "Cerrado", color: "#374151" },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e4e4e7",
        borderRadius: 8,
        padding: "8px 12px",
        fontSize: 12,
      }}
    >
      <p style={{ margin: "0 0 4px", color: "#a1a1aa" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin: 0, color: p.color, fontWeight: 500 }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get("/tickets/dashboard/stats")).data,
    refetchInterval: 60000,
  });

  const areaData = (() => {
    if (!data?.byStatus) return [];
    const map = {};
    data.byStatus.forEach(({ date, status, count }) => {
      if (!map[date]) map[date] = { date: date.slice(5) };
      map[date][status] = parseInt(count);
    });
    return Object.values(map).slice(-14);
  })();

  const s = data?.summary || {};

  const statCards = [
    { label: "Total", value: s.total, accent: "#18181b" },
    { label: "Abiertos", value: s.open, accent: "#6366f1" },
    { label: "En progreso", value: s.in_progress, accent: "#f59e0b" },
    { label: "Resueltos", value: s.resolved, accent: "#10b981" },
  ];

  if (isLoading)
    return (
      <Layout>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "60vh",
            color: "#a1a1aa",
            fontSize: 13,
          }}
        >
          Cargando...
        </div>
      </Layout>
    );

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        .dash-card { background:#fff; border:1px solid #e4e4e7; border-radius:12px; }
        .ticket-row:hover { background:#fafafa; }
        .stat-card:hover { border-color:#d4d4d8; }
      `}</style>

      <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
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
              Dashboard
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#a1a1aa" }}>
              Bienvenido, {user?.name}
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

        {/* Stat cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 12,
            marginBottom: 16,
          }}
        >
          {statCards.map((c) => (
            <div
              key={c.label}
              className="dash-card stat-card"
              style={{
                padding: "16px 18px",
                transition: "border-color 0.15s",
                cursor: "default",
              }}
            >
              <p
                style={{
                  margin: "0 0 8px",
                  fontSize: 11.5,
                  color: "#a1a1aa",
                  fontWeight: 500,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                {c.label}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: 28,
                  fontWeight: 600,
                  color: c.accent,
                  lineHeight: 1,
                }}
              >
                {c.value ?? "—"}
              </p>
            </div>
          ))}
        </div>

        {/* Grid principal — todo en una vista */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 300px",
            gridTemplateRows: "auto auto",
            gap: 12,
          }}
        >
          {/* Area chart — ocupa 2 columnas */}
          <div
            className="dash-card"
            style={{ gridColumn: "1 / 3", padding: "16px 20px" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#18181b",
                }}
              >
                Tendencia — últimos 14 días
              </p>
              <div style={{ display: "flex", gap: 12 }}>
                {[
                  { label: "Abiertos", color: "#6366f1" },
                  { label: "Resueltos", color: "#10b981" },
                ].map((l) => (
                  <span
                    key={l.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11,
                      color: "#71717a",
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: l.color,
                        display: "inline-block",
                      }}
                    />
                    {l.label}
                  </span>
                ))}
              </div>
            </div>
            {areaData.length > 0 ? (
              <ResponsiveContainer width="100%" height={130}>
                <AreaChart
                  data={areaData}
                  margin={{ top: 0, right: 0, left: -28, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gOpen" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#6366f1"
                        stopOpacity={0.12}
                      />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#10b981"
                        stopOpacity={0.12}
                      />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#f4f4f5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10.5, fill: "#a1a1aa" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10.5, fill: "#a1a1aa" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="open"
                    name="Abiertos"
                    stroke="#6366f1"
                    strokeWidth={1.8}
                    fill="url(#gOpen)"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resueltos"
                    stroke="#10b981"
                    strokeWidth={1.8}
                    fill="url(#gResolved)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div
                style={{
                  height: 130,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#a1a1aa",
                  fontSize: 12,
                }}
              >
                Sin datos suficientes
              </div>
            )}
          </div>

          {/* SLA en riesgo — columna derecha, ocupa 2 filas */}
          <div
            className="dash-card"
            style={{
              gridColumn: "3",
              gridRow: "1 / 3",
              padding: "16px 18px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#18181b",
                }}
              >
                SLA en riesgo
              </p>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 500,
                  padding: "2px 7px",
                  borderRadius: 99,
                  background: "#fee2e2",
                  color: "#dc2626",
                }}
              >
                {data?.slaAtRisk?.length ?? 0}
              </span>
            </div>
            {!data?.slaAtRisk?.length ? (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <p style={{ fontSize: 12, color: "#a1a1aa", margin: 0 }}>
                  Sin tickets en riesgo
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  overflowY: "auto",
                }}
              >
                {data.slaAtRisk.map((t) => {
                  const hours = Math.floor(
                    (new Date(t.sla_resolution_due_at) - new Date()) / 3600000,
                  );
                  const pc =
                    priorityConfig[t.priority] || priorityConfig.medium;
                  return (
                    <div
                      key={t.id}
                      className="ticket-row"
                      onClick={() => navigate(`/tickets/${t.id}`)}
                      style={{
                        padding: "8px 10px",
                        borderRadius: 8,
                        cursor: "pointer",
                        transition: "background 0.1s",
                        border: "1px solid #f4f4f5",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: 3,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 500,
                            padding: "1px 6px",
                            borderRadius: 99,
                            background: pc.bg,
                            color: pc.color,
                          }}
                        >
                          {pc.label}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            color: hours < 4 ? "#dc2626" : "#d97706",
                            fontWeight: 500,
                          }}
                        >
                          {hours <= 0 ? "Vencido" : `${hours}h`}
                        </span>
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 12,
                          fontWeight: 500,
                          color: "#18181b",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.title}
                      </p>
                      <p
                        style={{
                          margin: "1px 0 0",
                          fontSize: 11,
                          color: "#a1a1aa",
                        }}
                      >
                        {t.department_name}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actividad reciente */}
          <div
            className="dash-card"
            style={{ padding: "16px 18px", overflow: "hidden" }}
          >
            <p
              style={{
                margin: "0 0 12px",
                fontSize: 13,
                fontWeight: 600,
                color: "#18181b",
              }}
            >
              Actividad reciente
            </p>
            {!data?.recent?.length ? (
              <p style={{ fontSize: 12, color: "#a1a1aa", margin: 0 }}>
                Sin actividad
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {data.recent.slice(0, 5).map((r, i) => (
                  <div
                    key={i}
                    className="ticket-row"
                    onClick={() => navigate(`/tickets/${r.ticket_id}`)}
                    style={{
                      display: "flex",
                      gap: 8,
                      padding: "6px 6px",
                      borderRadius: 7,
                      cursor: "pointer",
                      transition: "background 0.1s",
                    }}
                  >
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: "#f4f4f5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10.5,
                        fontWeight: 600,
                        color: "#71717a",
                        flexShrink: 0,
                      }}
                    >
                      {r.changed_by_name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 12,
                          color: "#18181b",
                          lineHeight: 1.4,
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>
                          {r.changed_by_name}
                        </span>{" "}
                        {r.field === "status"
                          ? "cambió estado"
                          : r.field === "assigned_to"
                            ? "reasignó"
                            : `actualizó ${r.field}`}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 11,
                          color: "#a1a1aa",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {r.ticket_title}
                      </p>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 10.5,
                        color: "#a1a1aa",
                        flexShrink: 0,
                        alignSelf: "center",
                      }}
                    >
                      {new Date(r.created_at).toLocaleString("es-MX", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bar chart */}
          <div className="dash-card" style={{ padding: "16px 18px" }}>
            <p
              style={{
                margin: "0 0 12px",
                fontSize: 13,
                fontWeight: 600,
                color: "#18181b",
              }}
            >
              Por estado
            </p>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart
                data={[
                  {
                    name: "Abierto",
                    value: parseInt(s.open) || 0,
                    fill: "#6366f1",
                  },
                  {
                    name: "Progreso",
                    value: parseInt(s.in_progress) || 0,
                    fill: "#f59e0b",
                  },
                  {
                    name: "Espera",
                    value: parseInt(s.waiting) || 0,
                    fill: "#a1a1aa",
                  },
                  {
                    name: "Resuelto",
                    value: parseInt(s.resolved) || 0,
                    fill: "#10b981",
                  },
                ]}
                margin={{ top: 0, right: 0, left: -28, bottom: 0 }}
                barSize={24}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f4f4f5"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10.5, fill: "#a1a1aa" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10.5, fill: "#a1a1aa" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "#f9f9f9" }}
                />
                <Bar
                  dataKey="value"
                  name="Tickets"
                  radius={[4, 4, 0, 0]}
                  fill="#6366f1"
                  label={false}
                >
                  {[
                    { fill: "#6366f1" },
                    { fill: "#f59e0b" },
                    { fill: "#a1a1aa" },
                    { fill: "#10b981" },
                  ].map((entry, i) => (
                    <rect key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Layout>
  );
}
