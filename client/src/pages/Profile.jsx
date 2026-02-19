import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import Layout from "../components/Layout";
import Toast from "../components/Toast";
import useToast from "../hooks/useToast";

const roleConfig = {
  admin: { label: "Admin", color: "#7c3aed", bg: "#ede9fe" },
  agent: { label: "Agente", color: "#d97706", bg: "#fef3c7" },
  client: { label: "Cliente", color: "#059669", bg: "#d1fae5" },
};

const inputStyle = {
  width: "100%",
  padding: "8px 12px",
  border: "1px solid #e4e4e7",
  borderRadius: 8,
  fontSize: 13,
  fontFamily: "'DM Sans', sans-serif",
  color: "#18181b",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.15s",
  background: "#fff",
};

const labelStyle = {
  display: "block",
  fontSize: 11.5,
  fontWeight: 500,
  color: "#71717a",
  marginBottom: 5,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

export default function Profile() {
  const qc = useQueryClient();
  const { toasts, addToast } = useToast();

  const [profileForm, setProfileForm] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.get("/users/me");
      setProfileForm({ name: res.data.user.name, email: res.data.user.email });
      return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (d) => api.put("/users/me", d),
    onSuccess: () => {
      qc.invalidateQueries(["me"]);
      addToast("Perfil actualizado");
    },
    onError: (e) =>
      addToast(e.response?.data?.message || "Error al actualizar", "error"),
  });

  const passwordMutation = useMutation({
    mutationFn: (d) => api.put("/users/me/password", d),
    onSuccess: () => {
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      addToast("Contraseña actualizada");
    },
    onError: (e) =>
      addToast(
        e.response?.data?.message || "Error al cambiar contraseña",
        "error",
      ),
  });

  const handleProfile = (e) => {
    e.preventDefault();
    updateMutation.mutate(profileForm);
  };

  const handlePassword = (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password)
      return addToast("Las contraseñas no coinciden", "error");
    if (passwordForm.new_password.length < 6)
      return addToast("Mínimo 6 caracteres", "error");
    passwordMutation.mutate({
      current_password: passwordForm.current_password,
      new_password: passwordForm.new_password,
    });
  };

  const user = data?.user;
  const rc = roleConfig[user?.role] || roleConfig.client;

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        .prof-input:focus { border-color: #a1a1aa !important; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 600,
              color: "#18181b",
            }}
          >
            Mi perfil
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "#a1a1aa" }}>
            Administra tu información personal y contraseña
          </p>
        </div>

        {isLoading ? (
          <p style={{ fontSize: 13, color: "#a1a1aa" }}>Cargando...</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 280px",
              gap: 16,
              alignItems: "start",
            }}
          >
            {/* Columna izquierda */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Editar info */}
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "20px 24px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 16px",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#a1a1aa",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  Información personal
                </p>
                <form onSubmit={handleProfile}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 14,
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Nombre</label>
                      <input
                        className="prof-input"
                        style={inputStyle}
                        value={profileForm?.name || ""}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            name: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Email</label>
                      <input
                        className="prof-input"
                        style={inputStyle}
                        type="email"
                        value={profileForm?.email || ""}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            email: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button
                      type="submit"
                      disabled={updateMutation.isPending}
                      style={{
                        padding: "8px 20px",
                        background: "#18181b",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: "pointer",
                        fontFamily: "'DM Sans', sans-serif",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {updateMutation.isPending && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          style={{ animation: "spin 0.8s linear infinite" }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"
                          />
                        </svg>
                      )}
                      {updateMutation.isPending
                        ? "Guardando..."
                        : "Guardar cambios"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Cambiar contraseña */}
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "20px 24px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 16px",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#a1a1aa",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  Cambiar contraseña
                </p>
                <form onSubmit={handlePassword}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                      marginBottom: 16,
                    }}
                  >
                    {[
                      {
                        field: "current_password",
                        label: "Contraseña actual",
                        key: "current",
                      },
                      {
                        field: "new_password",
                        label: "Nueva contraseña",
                        key: "new",
                      },
                      {
                        field: "confirm_password",
                        label: "Confirmar contraseña",
                        key: "confirm",
                      },
                    ].map(({ field, label, key }) => (
                      <div key={field}>
                        <label style={labelStyle}>{label}</label>
                        <div style={{ position: "relative" }}>
                          <input
                            className="prof-input"
                            style={inputStyle}
                            type={showPasswords[key] ? "text" : "password"}
                            value={passwordForm[field]}
                            onChange={(e) =>
                              setPasswordForm((p) => ({
                                ...p,
                                [field]: e.target.value,
                              }))
                            }
                            required
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswords((p) => ({
                                ...p,
                                [key]: !p[key],
                              }))
                            }
                            style={{
                              position: "absolute",
                              right: 10,
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "#a1a1aa",
                            }}
                          >
                            <svg
                              width="15"
                              height="15"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              {showPasswords[key] ? (
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21"
                                />
                              ) : (
                                <>
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                  />
                                </>
                              )}
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button
                      type="submit"
                      disabled={passwordMutation.isPending}
                      style={{
                        padding: "8px 20px",
                        background: "#18181b",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: "pointer",
                        fontFamily: "'DM Sans', sans-serif",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {passwordMutation.isPending && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          style={{ animation: "spin 0.8s linear infinite" }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"
                          />
                        </svg>
                      )}
                      {passwordMutation.isPending
                        ? "Actualizando..."
                        : "Cambiar contraseña"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Columna derecha */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Avatar card */}
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "20px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #818cf8, #6366f1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 26,
                    fontWeight: 600,
                    margin: "0 auto 12px",
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#18181b",
                  }}
                >
                  {user?.name}
                </p>
                <p
                  style={{
                    margin: "3px 0 10px",
                    fontSize: 12,
                    color: "#a1a1aa",
                  }}
                >
                  {user?.email}
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 500,
                      padding: "2px 8px",
                      borderRadius: 99,
                      background: rc.bg,
                      color: rc.color,
                    }}
                  >
                    {rc.label}
                  </span>
                  {user?.department_name && (
                    <span
                      style={{
                        fontSize: 11.5,
                        padding: "2px 8px",
                        borderRadius: 99,
                        background: "#f4f4f5",
                        color: "#71717a",
                      }}
                    >
                      {user.department_name}
                    </span>
                  )}
                </div>
              </div>

              {/* Detalles */}
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "18px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 14px",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#a1a1aa",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  Detalles
                </p>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {[
                    { label: "Rol", value: rc.label },
                    {
                      label: "Departamento",
                      value: user?.department_name || "Sin departamento",
                    },
                    {
                      label: "Miembro desde",
                      value: new Date(user?.created_at).toLocaleDateString(
                        "es-MX",
                        { day: "2-digit", month: "long", year: "numeric" },
                      ),
                    },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p
                        style={{
                          margin: "0 0 1px",
                          fontSize: 10.5,
                          color: "#a1a1aa",
                        }}
                      >
                        {label}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 12.5,
                          color: "#18181b",
                          fontWeight: 500,
                        }}
                      >
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Toast toasts={toasts} />
    </Layout>
  );
}
