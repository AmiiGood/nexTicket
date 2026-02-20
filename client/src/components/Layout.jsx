import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useNotificationStore from "../store/useNotificationStore";

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="19"
        height="19"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
          d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 13a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6z"
        />
      </svg>
    ),
    roles: ["admin", "agent", "client"],
  },
  {
    to: "/tickets",
    label: "Tickets",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="19"
        height="19"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
        />
      </svg>
    ),
    roles: ["admin", "agent", "client"],
  },
  {
    to: "/admin",
    label: "Administración",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="19"
        height="19"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
    roles: ["admin"],
  },
];

function Tooltip({ label }) {
  return (
    <div
      style={{
        position: "absolute",
        left: "calc(100% + 12px)",
        top: "50%",
        transform: "translateY(-50%)",
        background: "#18181b",
        color: "#fff",
        padding: "5px 10px",
        borderRadius: 7,
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: "nowrap",
        pointerEvents: "none",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        zIndex: 100,
      }}
    >
      {label}
      <div
        style={{
          position: "absolute",
          right: "100%",
          top: "50%",
          transform: "translateY(-50%)",
          border: "5px solid transparent",
          borderRightColor: "#18181b",
        }}
      />
    </div>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    notifications,
    unread,
    fetch: fetchNotifications,
    markAllAsRead,
  } = useNotificationStore();
  const [expanded, setExpanded] = useState(() => {
    return localStorage.getItem("sidebar_expanded") === "true";
  });
  const [hoveredItem, setHoveredItem] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setShowNotifications(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target))
        setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const filteredNav = navItems.filter((i) => i.roles.includes(user?.role));

  return (
    <div
      style={{
        fontFamily: "'DM Sans', sans-serif",
        display: "flex",
        minHeight: "100vh",
        background: "#f4f4f5",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=DM+Serif+Display:ital@0;1&display=swap');

        .sidebar-wrap { transition: width 0.22s cubic-bezier(.4,0,.2,1); }
        .sidebar-inner { transition: width 0.22s cubic-bezier(.4,0,.2,1); }
        .nav-label { transition: opacity 0.15s, max-width 0.22s; overflow: hidden; }
        .main-wrap { transition: margin-left 0.22s cubic-bezier(.4,0,.2,1); }

        .nav-item-btn:hover { background: #f4f4f5; }
        .nav-item-btn.active { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e4e4e7; border-radius: 99px; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside
        className="sidebar-inner"
        style={{
          width: expanded ? 220 : 64,
          minHeight: "100vh",
          background: "#fff",
          borderRight: "1px solid #e4e4e7",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 30,
          overflow: "visible",
        }}
      >
        {/* Logo + toggle */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: expanded ? "space-between" : "center",
            padding: "16px 14px",
            borderBottom: "1px solid #f4f4f5",
            minHeight: 60,
          }}
        >
          {expanded && (
            <span
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: 18,
                color: "#09090b",
                whiteSpace: "nowrap",
              }}
            >
              Nex<span style={{ color: "#6366f1" }}>Ticket</span>
            </span>
          )}
          <button
            onClick={() => {
              const next = !expanded;
              setExpanded(next);
              localStorage.setItem("sidebar_expanded", next);
            }}
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: "1px solid #e4e4e7",
              background: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#a1a1aa",
              flexShrink: 0,
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#f4f4f5")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
          >
            {expanded ? (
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
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            ) : (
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
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Nav items */}
        <nav
          style={{
            flex: 1,
            padding: "10px 8px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
            overflow: "hidden",
          }}
        >
          {!expanded && (
            <p
              style={{
                fontSize: 9,
                fontWeight: 600,
                color: "#d4d4d8",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                textAlign: "center",
                marginBottom: 4,
              }}
            >
              Nav
            </p>
          )}
          {expanded && (
            <p
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: "#a1a1aa",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                paddingLeft: 8,
                marginBottom: 4,
              }}
            >
              Navegación
            </p>
          )}
          {filteredNav.map((item) => {
            const active = location.pathname === item.to;
            return (
              <div
                key={item.to}
                style={{ position: "relative" }}
                onMouseEnter={() => !expanded && setHoveredItem(item.to)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <Link
                  to={item.to}
                  className={`nav-item-btn ${active ? "active" : ""}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: expanded ? "8px 10px" : "9px",
                    borderRadius: 9,
                    textDecoration: "none",
                    color: active ? "#6366f1" : "#71717a",
                    fontWeight: active ? 500 : 400,
                    fontSize: 13.5,
                    justifyContent: expanded ? "flex-start" : "center",
                    transition: "color 0.15s",
                  }}
                >
                  <span
                    style={{
                      flexShrink: 0,
                      color: active ? "#6366f1" : "#a1a1aa",
                    }}
                  >
                    {item.icon}
                  </span>
                  {expanded && (
                    <span
                      className="nav-label"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      {item.label}
                    </span>
                  )}
                </Link>
                {!expanded && hoveredItem === item.to && (
                  <Tooltip label={item.label} />
                )}
              </div>
            );
          })}
        </nav>

        {/* User section */}
        <div style={{ padding: "8px", borderTop: "1px solid #f4f4f5" }}>
          {expanded ? (
            // Expandida — muestra usuario + menú
            <div style={{ position: "relative" }} ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 9,
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#f4f4f5")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "none")
                }
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #818cf8, #6366f1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{ textAlign: "left", overflow: "hidden", flex: 1 }}>
                  <p
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: "#18181b",
                      margin: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user?.name}
                  </p>
                  <p
                    style={{
                      fontSize: 11,
                      color: "#a1a1aa",
                      margin: 0,
                      textTransform: "capitalize",
                    }}
                  >
                    {user?.role}
                  </p>
                </div>
              </button>

              {showUserMenu && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 6px)",
                    left: 0,
                    right: 0,
                    background: "#fff",
                    border: "1px solid #e4e4e7",
                    borderRadius: 12,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                    overflow: "hidden",
                    zIndex: 50,
                  }}
                >
                  <div
                    style={{
                      padding: "12px 14px",
                      borderBottom: "1px solid #f4f4f5",
                    }}
                  >
                    <p
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: "#18181b",
                        margin: 0,
                      }}
                    >
                      {user?.name}
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: "#a1a1aa",
                        margin: "2px 0 0",
                        textTransform: "capitalize",
                      }}
                    >
                      {user?.role}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate("/profile");
                    }}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 14px",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      color: "#18181b",
                      fontSize: 13,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#f4f4f5")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "none")
                    }
                  >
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
                    Mi perfil
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 14px",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      color: "#ef4444",
                      fontSize: 13,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#fef2f2")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "none")
                    }
                  >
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
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            // Colapsada — avatar + botón logout directo
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
              }}
            >
              <div
                style={{ position: "relative" }}
                onMouseEnter={() => setHoveredItem("profile")}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <div
                  onClick={() => navigate("/profile")}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #818cf8, #6366f1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  title={user?.name}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                {hoveredItem === "profile" && <Tooltip label="Mi perfil" />}
              </div>
              <div
                style={{
                  width: "100%",
                  height: "1px",
                  background: "#f4f4f5",
                  margin: "2px 0",
                }}
              />
              <div
                style={{ position: "relative" }}
                onMouseEnter={() => setHoveredItem("logout")}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <button
                  onClick={handleLogout}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#a1a1aa",
                    transition: "background 0.15s, color 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#fef2f2";
                    e.currentTarget.style.color = "#ef4444";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                    e.currentTarget.style.color = "#a1a1aa";
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                </button>
                {hoveredItem === "logout" && <Tooltip label="Cerrar sesión" />}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div
        className="main-wrap"
        style={{
          flex: 1,
          marginLeft: expanded ? 220 : 64,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        {/* Topbar */}
        <header
          style={{
            height: 56,
            background: "#fff",
            borderBottom: "1px solid #e4e4e7",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "0 24px",
            gap: 8,
            position: "sticky",
            top: 0,
            zIndex: 20,
          }}
        >
          {/* Notificaciones */}
          <div style={{ position: "relative" }} ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                position: "relative",
                width: 36,
                height: 36,
                borderRadius: 9,
                border: "1px solid #e4e4e7",
                background: "#fff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#a1a1aa",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#f4f4f5")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
            >
              <svg
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              {unread > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    width: 7,
                    height: 7,
                    background: "#ef4444",
                    borderRadius: "50%",
                    border: "1.5px solid #fff",
                  }}
                />
              )}
            </button>

            {showNotifications && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 8px)",
                  width: 320,
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 14,
                  boxShadow: "0 12px 32px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                  zIndex: 50,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    borderBottom: "1px solid #f4f4f5",
                  }}
                >
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: "#18181b" }}
                  >
                    Notificaciones
                  </span>
                  {unread > 0 && (
                    <button
                      onClick={markAllAsRead}
                      style={{
                        fontSize: 11,
                        color: "#6366f1",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      Marcar todas como leídas
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: 300, overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <p
                      style={{
                        textAlign: "center",
                        color: "#a1a1aa",
                        fontSize: 13,
                        padding: "24px 0",
                      }}
                    >
                      Sin notificaciones
                    </p>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          navigate(`/tickets/${n.ticket_id}`);
                          setShowNotifications(false);
                        }}
                        style={{
                          padding: "12px 16px",
                          borderBottom: "1px solid #f9f9f9",
                          background: n.read ? "#fff" : "#fafaf9",
                          cursor: "pointer",
                          transition: "background 0.15s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "#f4f4f5")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = n.read
                            ? "#fff"
                            : "#fafaf9")
                        }
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: 13,
                            fontWeight: n.read ? 400 : 500,
                            color: "#18181b",
                          }}
                        >
                          {n.ticket_title}
                        </p>
                        <p
                          style={{
                            margin: "2px 0 0",
                            fontSize: 11,
                            color: "#a1a1aa",
                          }}
                        >
                          {n.type === "status_changed"
                            ? "Estado actualizado"
                            : n.type === "ticket_assigned"
                              ? "Ticket asignado"
                              : n.type === "comment_added"
                                ? "Nuevo comentario"
                                : n.type === "sla_warning"
                                  ? "⚠ SLA por vencer"
                                  : n.type}
                          {" · "}
                          {new Date(n.created_at).toLocaleString("es-MX", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    ))
                  )}
                  <div
                    style={{
                      padding: "10px 16px",
                      borderTop: "1px solid #f4f4f5",
                      textAlign: "center",
                    }}
                  >
                    <button
                      onClick={() => {
                        navigate("/notifications");
                        setShowNotifications(false);
                      }}
                      style={{
                        fontSize: 12,
                        color: "#6366f1",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontFamily: "'DM Sans', sans-serif",
                      }}
                    >
                      Ver todas las notificaciones
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <main style={{ flex: 1, padding: "16px 20px", overflow: "hidden" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
