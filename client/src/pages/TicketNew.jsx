import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Layout from "../components/Layout";
import Toast from "../components/Toast";
import useToast from "../hooks/useToast";

export default function TicketNew() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toasts, addToast } = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    department_id: "",
    category_id: "",
    subcategory_id: "",
  });

  const { data: deptData } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });

  const { data: catData } = useQuery({
    queryKey: ["categories", form.department_id],
    queryFn: async () =>
      (await api.get(`/categories?department_id=${form.department_id}`)).data,
    enabled: !!form.department_id,
  });

  const { data: subData } = useQuery({
    queryKey: ["subcategories", form.category_id],
    queryFn: async () =>
      (await api.get(`/categories/${form.category_id}/subcategories`)).data,
    enabled: !!form.category_id,
  });

  const mutation = useMutation({
    mutationFn: (payload) => api.post("/tickets", payload),
    onSuccess: (res) => navigate(`/tickets/${res.data.ticket.id}`),
    onError: () => addToast("Error al crear el ticket", "error"),
  });

  const handleChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "department_id") {
        next.category_id = "";
        next.subcategory_id = "";
      }
      if (field === "category_id") {
        next.subcategory_id = "";
      }
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return addToast("El título es requerido", "error");
    mutation.mutate({
      ...form,
      department_id: form.department_id || null,
      category_id: form.category_id || null,
      subcategory_id: form.subcategory_id || null,
    });
  };

  const departments = deptData?.departments || [];
  const categories = catData?.categories || [];
  const subcategories = subData?.subcategories || [];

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

  const priorityOptions = [
    { value: "low", label: "Baja", color: "#a1a1aa" },
    { value: "medium", label: "Media", color: "#f59e0b" },
    { value: "high", label: "Alta", color: "#ef4444" },
    { value: "critical", label: "Crítica", color: "#8b5cf6" },
  ];

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        .form-input:focus { border-color: #a1a1aa !important; }
        .priority-btn { transition: all 0.15s; }
        .priority-btn:hover { opacity: 0.85; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <button
            onClick={() => navigate("/tickets")}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: "1px solid #e4e4e7",
              background: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#71717a",
              flexShrink: 0,
            }}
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 18,
                fontWeight: 600,
                color: "#18181b",
              }}
            >
              Nuevo ticket
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#a1a1aa" }}>
              Completa la información para crear el ticket
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 300px",
              gap: 16,
              alignItems: "start",
            }}
          >
            {/* Columna izquierda — formulario */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 12,
                padding: 24,
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              {/* Título */}
              <div>
                <label style={labelStyle}>Título *</label>
                <input
                  className="form-input"
                  style={inputStyle}
                  placeholder="Describe brevemente el problema"
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                />
              </div>

              {/* Descripción */}
              <div>
                <label style={labelStyle}>Descripción</label>
                <textarea
                  className="form-input"
                  style={{ ...inputStyle, resize: "vertical", minHeight: 140 }}
                  placeholder="Proporciona más detalles sobre el problema..."
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  rows={5}
                />
              </div>

              {/* Departamento + Categoría */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                <div>
                  <label style={labelStyle}>Departamento</label>
                  <select
                    className="form-input"
                    style={inputStyle}
                    value={form.department_id}
                    onChange={(e) =>
                      handleChange("department_id", e.target.value)
                    }
                  >
                    <option value="">Selecciona departamento</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Categoría</label>
                  <select
                    className="form-input"
                    style={{
                      ...inputStyle,
                      opacity: !form.department_id ? 0.5 : 1,
                    }}
                    value={form.category_id}
                    onChange={(e) =>
                      handleChange("category_id", e.target.value)
                    }
                    disabled={!form.department_id}
                  >
                    <option value="">Selecciona categoría</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subcategoría */}
              {subcategories.length > 0 && (
                <div>
                  <label style={labelStyle}>Subcategoría</label>
                  <select
                    className="form-input"
                    style={inputStyle}
                    value={form.subcategory_id}
                    onChange={(e) =>
                      handleChange("subcategory_id", e.target.value)
                    }
                  >
                    <option value="">Selecciona subcategoría</option>
                    {subcategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Acciones */}
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  paddingTop: 4,
                  borderTop: "1px solid #f4f4f5",
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate("/tickets")}
                  style={{
                    padding: "8px 20px",
                    border: "1px solid #e4e4e7",
                    borderRadius: 8,
                    background: "#fff",
                    color: "#71717a",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={mutation.isPending || !form.title.trim()}
                  style={{
                    flex: 1,
                    padding: "8px",
                    background: "#18181b",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor:
                      mutation.isPending || !form.title.trim()
                        ? "not-allowed"
                        : "pointer",
                    opacity: !form.title.trim() ? 0.5 : 1,
                    fontFamily: "'DM Sans', sans-serif",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  {mutation.isPending && (
                    <svg
                      width="13"
                      height="13"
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
                  {mutation.isPending ? "Creando ticket..." : "Crear ticket"}
                </button>
              </div>
            </div>

            {/* Columna derecha */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Prioridad */}
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "18px",
                }}
              >
                <label style={{ ...labelStyle, marginBottom: 12 }}>
                  Prioridad
                </label>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {priorityOptions.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => handleChange("priority", p.value)}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: 8,
                        cursor: "pointer",
                        border: `1.5px solid ${form.priority === p.value ? p.color : "#e4e4e7"}`,
                        background:
                          form.priority === p.value ? `${p.color}10` : "#fff",
                        color: form.priority === p.value ? p.color : "#71717a",
                        fontSize: 13,
                        fontWeight: form.priority === p.value ? 600 : 400,
                        fontFamily: "'DM Sans', sans-serif",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        transition: "all 0.15s",
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background:
                            form.priority === p.value ? p.color : "#d4d4d8",
                          flexShrink: 0,
                        }}
                      />
                      {p.label}
                      {form.priority === p.value && (
                        <svg
                          style={{ marginLeft: "auto" }}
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
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resumen */}
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "18px",
                }}
              >
                <p style={{ ...labelStyle, marginBottom: 12 }}>Resumen</p>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {[
                    { label: "Título", value: form.title || "—" },
                    {
                      label: "Departamento",
                      value:
                        departments.find((d) => d.id === form.department_id)
                          ?.name || "—",
                    },
                    {
                      label: "Categoría",
                      value:
                        categories.find((c) => c.id === form.category_id)
                          ?.name || "—",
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
                          color: value === "—" ? "#d4d4d8" : "#18181b",
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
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
        </form>
      </div>

      <Toast toasts={toasts} />
    </Layout>
  );
}
