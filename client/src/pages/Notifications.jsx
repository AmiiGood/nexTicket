import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import useNotificationStore from "../store/useNotificationStore";

const typeConfig = {
  status_changed: {
    label: "Estado actualizado",
    color: "#6366f1",
    bg: "#eef2ff",
    icon: (
      <svg
        width="14"
        height="14"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
        />
      </svg>
    ),
  },
  ticket_assigned: {
    label: "Ticket asignado",
    color: "#d97706",
    bg: "#fef3c7",
    icon: (
      <svg
        width="14"
        height="14"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    ),
  },
  comment_added: {
    label: "Nuevo comentario",
    color: "#059669",
    bg: "#d1fae5",
    icon: (
      <svg
        width="14"
        height="14"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
    ),
  },
  sla_warning: {
    label: "SLA por vencer",
    color: "#dc2626",
    bg: "#fee2e2",
    icon: (
      <svg
        width="14"
        height="14"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
};

function timeAgo(date) {
  const diff = Math.floor((new Date() - new Date(date)) / 1000);
  if (diff < 60) return "Hace un momento";
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `Hace ${Math.floor(diff / 86400)} días`;
  return new Date(date).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Agrupar por fecha
function groupByDate(notifications) {
  const groups = {};
  notifications.forEach((n) => {
    const date = new Date(n.created_at);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    let key;
    if (date.toDateString() === today.toDateString()) key = "Hoy";
    else if (date.toDateString() === yesterday.toDateString()) key = "Ayer";
    else
      key = date.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    if (!groups[key]) groups[key] = [];
    groups[key].push(n);
  });
  return groups;
}

export default function Notifications() {
  const navigate = useNavigate();
  const {
    notifications,
    unread,
    fetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const grouped = groupByDate(notifications);

  return (
    <Layout>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');`}</style>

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
              Notificaciones
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#a1a1aa" }}>
              {unread > 0
                ? `${unread} notificación${unread > 1 ? "es" : ""} sin leer`
                : "Todo al día"}
            </p>
          </div>
          {unread > 0 && (
            <button
              onClick={markAllAsRead}
              style={{
                fontSize: 12.5,
                color: "#6366f1",
                background: "#eef2ff",
                border: "none",
                borderRadius: 8,
                padding: "7px 14px",
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 500,
              }}
            >
              Marcar todas como leídas
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e4e4e7",
              borderRadius: 12,
              padding: "64px 0",
              textAlign: "center",
            }}
          >
            <svg
              width="36"
              height="36"
              fill="none"
              viewBox="0 0 24 24"
              stroke="#d4d4d8"
              style={{ margin: "0 auto 12px", display: "block" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <p
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "#a1a1aa",
              }}
            >
              Sin notificaciones
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#d4d4d8" }}>
              Aquí aparecerán tus alertas y actualizaciones
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {Object.entries(grouped).map(([dateLabel, items]) => (
              <div key={dateLabel}>
                {/* Separador de fecha */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "#a1a1aa",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {dateLabel}
                  </span>
                  <div style={{ flex: 1, height: 1, background: "#f4f4f5" }} />
                  <span
                    style={{
                      fontSize: 11,
                      color: "#d4d4d8",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {items.length}{" "}
                    {items.length === 1 ? "notificación" : "notificaciones"}
                  </span>
                </div>

                {/* Cards */}
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  {items.map((n) => {
                    const tc = typeConfig[n.type] || {
                      label: n.type,
                      color: "#71717a",
                      bg: "#f4f4f5",
                      icon: null,
                    };
                    return (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (!n.read) markAsRead(n.id);
                          navigate(`/tickets/${n.ticket_id}`);
                        }}
                        style={{
                          background: n.read ? "#fff" : "#fafaf9",
                          border: `1px solid ${n.read ? "#e4e4e7" : "#e4e4e7"}`,
                          borderLeft: `3px solid ${n.read ? "#e4e4e7" : tc.color}`,
                          borderRadius: 10,
                          padding: "12px 16px",
                          cursor: "pointer",
                          transition: "background 0.15s, box-shadow 0.15s",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#f9f9f9";
                          e.currentTarget.style.boxShadow =
                            "0 2px 8px rgba(0,0,0,0.06)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = n.read
                            ? "#fff"
                            : "#fafaf9";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        {/* Icono tipo */}
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: tc.bg,
                            color: tc.color,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {tc.icon}
                        </div>

                        {/* Contenido */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              marginBottom: 3,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 500,
                                color: tc.color,
                              }}
                            >
                              {tc.label}
                            </span>
                            {!n.read && (
                              <span
                                style={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: "50%",
                                  background: tc.color,
                                  flexShrink: 0,
                                }}
                              />
                            )}
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 13,
                              fontWeight: n.read ? 400 : 500,
                              color: "#18181b",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {n.ticket_title || "Ticket"}
                          </p>
                          <p
                            style={{
                              margin: "3px 0 0",
                              fontSize: 11.5,
                              color: "#a1a1aa",
                            }}
                          >
                            {timeAgo(n.created_at)}
                          </p>
                        </div>

                        {/* Acción + flecha */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexShrink: 0,
                          }}
                        >
                          {!n.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(n.id);
                              }}
                              style={{
                                fontSize: 11,
                                color: "#a1a1aa",
                                background: "#f4f4f5",
                                border: "none",
                                borderRadius: 6,
                                padding: "3px 8px",
                                cursor: "pointer",
                                fontFamily: "'DM Sans', sans-serif",
                              }}
                            >
                              Leída
                            </button>
                          )}
                          <svg
                            width="14"
                            height="14"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="#d4d4d8"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
