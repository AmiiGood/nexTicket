import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import Layout from "../components/Layout";
import Toast from "../components/Toast";
import useToast from "../hooks/useToast";

// ── Helpers ────────────────────────────────────────────────────────────────
const roleConfig = {
  admin: { label: "Admin", color: "#7c3aed", bg: "#ede9fe" },
  agent: { label: "Agente", color: "#d97706", bg: "#fef3c7" },
  client: { label: "Cliente", color: "#059669", bg: "#d1fae5" },
};

const inputStyle = {
  width: "100%",
  padding: "7px 10px",
  border: "1px solid #e4e4e7",
  borderRadius: 7,
  fontSize: 12.5,
  fontFamily: "'DM Sans', sans-serif",
  color: "#18181b",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.15s",
  background: "#fff",
};

const labelStyle = {
  display: "block",
  fontSize: 11,
  fontWeight: 500,
  color: "#71717a",
  marginBottom: 4,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

function Modal({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.3)",
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          padding: 24,
          width: 420,
          boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              color: "#18181b",
            }}
          >
            {title}
          </h3>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "none",
              cursor: "pointer",
              color: "#a1a1aa",
              fontSize: 18,
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

function SubmitBtn({ loading, label, disabled }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      style={{
        width: "100%",
        padding: "8px",
        background: "#18181b",
        color: "#fff",
        border: "none",
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        cursor: loading ? "not-allowed" : "pointer",
        fontFamily: "'DM Sans', sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        marginTop: 4,
      }}
    >
      {loading && (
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
      {loading ? "Guardando..." : label}
    </button>
  );
}

function EmptyState({ text }) {
  return (
    <p
      style={{ margin: 0, fontSize: 12.5, color: "#a1a1aa", padding: "16px 0" }}
    >
      {text}
    </p>
  );
}

// ── Sección Usuarios ───────────────────────────────────────────────────────
function UsersTab({ addToast }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "client",
    department_id: "",
  });
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const { data: usersData, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get("/users")).data,
  });
  const { data: deptData } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });

  const departments = deptData?.departments || [];

  const filtered = useMemo(() => {
    return (usersData?.users || []).filter((u) => {
      if (
        search &&
        !u.name.toLowerCase().includes(search.toLowerCase()) &&
        !u.email.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      if (filterRole && u.role !== filterRole) return false;
      if (filterDept && u.department_id !== filterDept) return false;
      return true;
    });
  }, [usersData, search, filterRole, filterDept]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const openCreate = () => {
    setForm({
      name: "",
      email: "",
      password: "",
      role: "client",
      department_id: "",
    });
    setModal("create");
  };
  const openEdit = (u) => {
    setForm({
      name: u.name,
      email: u.email,
      password: "",
      role: u.role,
      department_id: u.department_id || "",
    });
    setModal(u);
  };

  const createMutation = useMutation({
    mutationFn: (d) => api.post("/users", d),
    onSuccess: () => {
      qc.invalidateQueries(["admin-users"]);
      setModal(null);
      addToast("Usuario creado");
    },
    onError: (e) =>
      addToast(e.response?.data?.message || "Error al crear usuario", "error"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/users/${id}`, d),
    onSuccess: () => {
      qc.invalidateQueries(["admin-users"]);
      setModal(null);
      addToast("Usuario actualizado");
    },
    onError: () => addToast("Error al actualizar", "error"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, department_id: form.department_id || null };
    if (modal === "create") createMutation.mutate(payload);
    else updateMutation.mutate({ id: modal.id, ...payload });
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const hasFilters = search || filterRole || filterDept;

  return (
    <>
      {/* Toolbar */}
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
        <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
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
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ ...inputStyle, paddingLeft: 28 }}
          />
        </div>

        <select
          style={{ ...inputStyle, width: 150 }}
          value={filterRole}
          onChange={(e) => {
            setFilterRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Todos los roles</option>
          <option value="admin">Admin</option>
          <option value="agent">Agente</option>
          <option value="client">Cliente</option>
        </select>

        <select
          style={{ ...inputStyle, width: 170 }}
          value={filterDept}
          onChange={(e) => {
            setFilterDept(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Todos los deptos.</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            onClick={() => {
              setSearch("");
              setFilterRole("");
              setFilterDept("");
              setPage(1);
            }}
            style={{
              ...inputStyle,
              width: "auto",
              padding: "7px 12px",
              color: "#71717a",
              cursor: "pointer",
            }}
          >
            Limpiar
          </button>
        )}

        <button
          onClick={openCreate}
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
            fontFamily: "'DM Sans', sans-serif",
            marginLeft: "auto",
          }}
        >
          <svg
            width="12"
            height="12"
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
          Nuevo usuario
        </button>
      </div>

      {/* Tabla */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #e4e4e7",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 130px 170px 100px 70px",
            padding: "8px 16px",
            background: "#fafafa",
            borderBottom: "1px solid #f4f4f5",
          }}
        >
          {["Nombre", "Rol", "Departamento", "Creado", ""].map((h) => (
            <span
              key={h}
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: "#a1a1aa",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {h}
            </span>
          ))}
        </div>

        <div>
          {isLoading ? (
            <p style={{ padding: 16, fontSize: 13, color: "#a1a1aa" }}>
              Cargando...
            </p>
          ) : paginated.length === 0 ? (
            <div style={{ padding: 24, textAlign: "center" }}>
              <EmptyState text="Sin usuarios encontrados" />
            </div>
          ) : (
            paginated.map((u, i) => {
              const rc = roleConfig[u.role] || roleConfig.client;
              return (
                <div
                  key={u.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 130px 170px 100px 70px",
                    padding: "10px 16px",
                    borderBottom:
                      i < paginated.length - 1 ? "1px solid #f9f9f9" : "none",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13,
                        fontWeight: 500,
                        color: "#18181b",
                      }}
                    >
                      {u.name}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: "#a1a1aa" }}>
                      {u.email}
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 500,
                      padding: "2px 8px",
                      borderRadius: 99,
                      background: rc.bg,
                      color: rc.color,
                      width: "fit-content",
                    }}
                  >
                    {rc.label}
                  </span>
                  <span
                    style={{
                      fontSize: 12.5,
                      color: u.department_name ? "#18181b" : "#a1a1aa",
                    }}
                  >
                    {u.department_name || "—"}
                  </span>
                  <span style={{ fontSize: 11.5, color: "#a1a1aa" }}>
                    {new Date(u.created_at).toLocaleDateString("es-MX", {
                      day: "2-digit",
                      month: "short",
                      year: "2-digit",
                    })}
                  </span>
                  <button
                    onClick={() => openEdit(u)}
                    style={{
                      fontSize: 12,
                      color: "#6366f1",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    Editar
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Paginación */}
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
              Página {page} de {totalPages} · {filtered.length} usuarios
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

      {/* Modal */}
      {modal && (
        <Modal
          title={modal === "create" ? "Nuevo usuario" : "Editar usuario"}
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSubmit}>
            <FormField label="Nombre">
              <input
                className="adm-input"
                style={inputStyle}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Email">
              <input
                className="adm-input"
                style={inputStyle}
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                required
              />
            </FormField>
            {modal === "create" && (
              <FormField label="Contraseña">
                <input
                  className="adm-input"
                  style={inputStyle}
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  required
                />
              </FormField>
            )}
            <FormField label="Rol">
              <select
                className="adm-input"
                style={inputStyle}
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value }))
                }
              >
                <option value="client">Cliente</option>
                <option value="agent">Agente</option>
                <option value="admin">Admin</option>
              </select>
            </FormField>
            {(form.role === "agent" || form.role === "admin") && (
              <FormField label="Departamento">
                <select
                  className="adm-input"
                  style={inputStyle}
                  value={form.department_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department_id: e.target.value }))
                  }
                >
                  <option value="">Sin departamento</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </FormField>
            )}
            <SubmitBtn
              loading={isPending}
              label={modal === "create" ? "Crear usuario" : "Guardar cambios"}
            />
          </form>
        </Modal>
      )}
    </>
  );
}

// ── Sección Departamentos ─────────────────────────────────────────────────
function DepartmentsTab({ addToast }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });

  const { data, isLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });

  const openCreate = () => {
    setForm({ name: "", description: "" });
    setModal("create");
  };
  const openEdit = (d) => {
    setForm({ name: d.name, description: d.description || "" });
    setModal(d);
  };

  const createMutation = useMutation({
    mutationFn: (d) => api.post("/departments", d),
    onSuccess: () => {
      qc.invalidateQueries(["departments"]);
      setModal(null);
      addToast("Departamento creado");
    },
    onError: () => addToast("Error al crear", "error"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/departments/${id}`, d),
    onSuccess: () => {
      qc.invalidateQueries(["departments"]);
      setModal(null);
      addToast("Departamento actualizado");
    },
    onError: () => addToast("Error al actualizar", "error"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (modal === "create") createMutation.mutate(form);
    else updateMutation.mutate({ id: modal.id, ...form });
  };

  const departments = data?.departments || [];
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 12,
        }}
      >
        <button
          onClick={openCreate}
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
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <svg
            width="12"
            height="12"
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
          Nuevo departamento
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 10,
        }}
      >
        {isLoading ? (
          <p style={{ fontSize: 13, color: "#a1a1aa" }}>Cargando...</p>
        ) : departments.length === 0 ? (
          <EmptyState text="Sin departamentos" />
        ) : (
          departments.map((d) => (
            <div
              key={d.id}
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 10,
                padding: "14px 16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: "#18181b",
                    }}
                  >
                    {d.name}
                  </p>
                  <p
                    style={{
                      margin: "3px 0 0",
                      fontSize: 12,
                      color: "#a1a1aa",
                    }}
                  >
                    {d.description || "Sin descripción"}
                  </p>
                </div>
                <button
                  onClick={() => openEdit(d)}
                  style={{
                    fontSize: 12,
                    color: "#6366f1",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    flexShrink: 0,
                  }}
                >
                  Editar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modal && (
        <Modal
          title={
            modal === "create" ? "Nuevo departamento" : "Editar departamento"
          }
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSubmit}>
            <FormField label="Nombre">
              <input
                className="adm-input"
                style={inputStyle}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Descripción">
              <input
                className="adm-input"
                style={inputStyle}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
              />
            </FormField>
            <SubmitBtn
              loading={isPending}
              label={modal === "create" ? "Crear" : "Guardar"}
            />
          </form>
        </Modal>
      )}
    </>
  );
}

// ── Sección Categorías ────────────────────────────────────────────────────
function CategoriesTab({ addToast }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [filterDept, setFilterDept] = useState("");
  const [form, setForm] = useState({ name: "", department_id: "" });

  const { data: deptData } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });
  const { data: catData, isLoading } = useQuery({
    queryKey: ["categories", filterDept],
    queryFn: async () =>
      (
        await api.get(
          `/categories${filterDept ? `?department_id=${filterDept}` : ""}`,
        )
      ).data,
  });

  const departments = deptData?.departments || [];
  const categories = catData?.categories || [];

  const openCreate = () => {
    setForm({ name: "", department_id: filterDept || "" });
    setModal("create");
  };
  const openEdit = (c) => {
    setForm({ name: c.name, department_id: c.department_id });
    setModal(c);
  };

  const createMutation = useMutation({
    mutationFn: (d) => api.post("/categories", d),
    onSuccess: () => {
      qc.invalidateQueries(["categories"]);
      setModal(null);
      addToast("Categoría creada");
    },
    onError: () => addToast("Error al crear", "error"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/categories/${id}`, d),
    onSuccess: () => {
      qc.invalidateQueries(["categories"]);
      setModal(null);
      addToast("Categoría actualizada");
    },
    onError: () => addToast("Error al actualizar", "error"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (modal === "create") createMutation.mutate(form);
    else updateMutation.mutate({ id: modal.id, ...form });
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <select
          style={{ ...inputStyle, width: 200 }}
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
        >
          <option value="">Todos los departamentos</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <button
          onClick={openCreate}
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
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <svg
            width="12"
            height="12"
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
          Nueva categoría
        </button>
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid #e4e4e7",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 180px 80px",
            padding: "8px 16px",
            background: "#fafafa",
            borderBottom: "1px solid #f4f4f5",
          }}
        >
          {["Categoría", "Departamento", ""].map((h) => (
            <span
              key={h}
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: "#a1a1aa",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {h}
            </span>
          ))}
        </div>
        {isLoading ? (
          <p style={{ padding: 16, fontSize: 13, color: "#a1a1aa" }}>
            Cargando...
          </p>
        ) : categories.length === 0 ? (
          <div style={{ padding: 16 }}>
            <EmptyState text="Sin categorías" />
          </div>
        ) : (
          categories.map((c, i) => (
            <div
              key={c.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 180px 80px",
                padding: "10px 16px",
                borderBottom:
                  i < categories.length - 1 ? "1px solid #f9f9f9" : "none",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 500, color: "#18181b" }}>
                {c.name}
              </span>
              <span style={{ fontSize: 12.5, color: "#71717a" }}>
                {c.department_name || "—"}
              </span>
              <button
                onClick={() => openEdit(c)}
                style={{
                  fontSize: 12,
                  color: "#6366f1",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Editar
              </button>
            </div>
          ))
        )}
      </div>

      {modal && (
        <Modal
          title={modal === "create" ? "Nueva categoría" : "Editar categoría"}
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSubmit}>
            <FormField label="Nombre">
              <input
                className="adm-input"
                style={inputStyle}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Departamento">
              <select
                className="adm-input"
                style={inputStyle}
                value={form.department_id}
                onChange={(e) =>
                  setForm((p) => ({ ...p, department_id: e.target.value }))
                }
                required
              >
                <option value="">Selecciona departamento</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </FormField>
            <SubmitBtn
              loading={isPending}
              label={modal === "create" ? "Crear" : "Guardar"}
            />
          </form>
        </Modal>
      )}
    </>
  );
}

// ── Sección SLA ───────────────────────────────────────────────────────────
function SLATab({ addToast }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    response_time_hours: "",
    resolution_time_hours: "",
  });

  const { data: deptData } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });
  const { data: slaData, isLoading } = useQuery({
    queryKey: ["sla"],
    queryFn: async () => (await api.get("/sla")).data,
  });

  const departments = deptData?.departments || [];
  const policies = slaData?.slas || [];

  const priorityConfig = {
    low: { label: "Baja", color: "#71717a", bg: "#f4f4f5" },
    medium: { label: "Media", color: "#d97706", bg: "#fef3c7" },
    high: { label: "Alta", color: "#dc2626", bg: "#fee2e2" },
    critical: { label: "Crítica", color: "#7c3aed", bg: "#ede9fe" },
  };

  const openEdit = (p) => {
    setForm({
      response_time_hours: p.response_time_hours,
      resolution_time_hours: p.resolution_time_hours,
    });
    setModal(p);
  };

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/sla/${id}`, d),
    onSuccess: () => {
      qc.invalidateQueries(["sla"]);
      setModal(null);
      addToast("SLA actualizado");
    },
    onError: () => addToast("Error al actualizar", "error"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate({ id: modal.id, ...form });
  };

  // Agrupar por departamento
  const grouped = departments.map((d) => ({
    ...d,
    policies: policies.filter((p) => p.department_name === d.name),
  }));

  return (
    <>
      {isLoading ? (
        <p style={{ fontSize: 13, color: "#a1a1aa" }}>Cargando...</p>
      ) : (
        grouped.map((d) => (
          <div key={d.id} style={{ marginBottom: 16 }}>
            <p
              style={{
                margin: "0 0 8px",
                fontSize: 13,
                fontWeight: 600,
                color: "#18181b",
              }}
            >
              {d.name}
            </p>
            <div
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "120px 1fr 1fr 80px",
                  padding: "8px 16px",
                  background: "#fafafa",
                  borderBottom: "1px solid #f4f4f5",
                }}
              >
                {["Prioridad", "Respuesta", "Resolución", ""].map((h) => (
                  <span
                    key={h}
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: "#a1a1aa",
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {h}
                  </span>
                ))}
              </div>
              {d.policies.length === 0 ? (
                <div style={{ padding: 16 }}>
                  <EmptyState text="Sin políticas configuradas" />
                </div>
              ) : (
                d.policies.map((p, i) => {
                  const pc =
                    priorityConfig[p.priority] || priorityConfig.medium;
                  return (
                    <div
                      key={p.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "120px 1fr 1fr 80px",
                        padding: "10px 16px",
                        borderBottom:
                          i < d.policies.length - 1
                            ? "1px solid #f9f9f9"
                            : "none",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 500,
                          padding: "2px 8px",
                          borderRadius: 99,
                          background: pc.bg,
                          color: pc.color,
                          width: "fit-content",
                        }}
                      >
                        {pc.label}
                      </span>
                      <span style={{ fontSize: 13, color: "#18181b" }}>
                        {p.response_time_hours}h
                      </span>
                      <span style={{ fontSize: 13, color: "#18181b" }}>
                        {p.resolution_time_hours}h
                      </span>
                      <button
                        onClick={() => openEdit(p)}
                        style={{
                          fontSize: 12,
                          color: "#6366f1",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontFamily: "'DM Sans', sans-serif",
                        }}
                      >
                        Editar
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))
      )}

      {modal && (
        <Modal title={`SLA — ${modal.priority}`} onClose={() => setModal(null)}>
          <form onSubmit={handleSubmit}>
            <FormField label="Tiempo de respuesta (horas)">
              <input
                className="adm-input"
                style={inputStyle}
                type="number"
                min="1"
                value={form.response_time_hours}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    response_time_hours: e.target.value,
                  }))
                }
                required
              />
            </FormField>
            <FormField label="Tiempo de resolución (horas)">
              <input
                className="adm-input"
                style={inputStyle}
                type="number"
                min="1"
                value={form.resolution_time_hours}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    resolution_time_hours: e.target.value,
                  }))
                }
                required
              />
            </FormField>
            <SubmitBtn loading={updateMutation.isPending} label="Guardar" />
          </form>
        </Modal>
      )}
    </>
  );
}

// ── Sección Equipos ───────────────────────────────────────────────────────
function TeamsTab({ addToast }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [memberModal, setMemberModal] = useState(null);
  const [form, setForm] = useState({ name: "", department_id: "" });
  const [selectedAgent, setSelectedAgent] = useState("");

  const { data: teamsData, isLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: async () => (await api.get("/teams")).data,
  });
  const { data: deptData } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments")).data,
  });
  const { data: agentsData } = useQuery({
    queryKey: ["agents"],
    queryFn: async () => (await api.get("/users?role=agent")).data,
  });

  const departments = deptData?.departments || [];
  const agents = agentsData?.users || [];
  const teams = teamsData?.teams || [];

  const createMutation = useMutation({
    mutationFn: (d) => api.post("/teams", d),
    onSuccess: () => {
      qc.invalidateQueries(["teams"]);
      setModal(null);
      addToast("Equipo creado");
    },
    onError: () => addToast("Error al crear equipo", "error"),
  });

  const addMemberMutation = useMutation({
    mutationFn: ({ teamId, user_id }) =>
      api.post(`/teams/${teamId}/members`, { user_id }),
    onSuccess: () => {
      qc.invalidateQueries(["teams"]);
      setSelectedAgent("");
      addToast("Miembro agregado");
    },
    onError: (e) =>
      addToast(
        e.response?.data?.message || "Error al agregar miembro",
        "error",
      ),
  });

  const removeMemberMutation = useMutation({
    mutationFn: ({ teamId, userId }) =>
      api.delete(`/teams/${teamId}/members/${userId}`),
    onSuccess: () => {
      qc.invalidateQueries(["teams"]);
      addToast("Miembro eliminado");
    },
    onError: () => addToast("Error al eliminar miembro", "error"),
  });

  const handleCreate = (e) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  const teamAgents = memberModal
    ? agents.filter((a) => a.department_id === memberModal.department_id)
    : [];
  const existingIds = memberModal?.members?.map((m) => m.id) || [];
  const availableAgents = teamAgents.filter((a) => !existingIds.includes(a.id));

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 12,
        }}
      >
        <button
          onClick={() => {
            setForm({ name: "", department_id: "" });
            setModal("create");
          }}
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
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <svg
            width="12"
            height="12"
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
          Nuevo equipo
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 10,
        }}
      >
        {isLoading ? (
          <p style={{ fontSize: 13, color: "#a1a1aa" }}>Cargando...</p>
        ) : teams.length === 0 ? (
          <EmptyState text="Sin equipos" />
        ) : (
          teams.map((t) => (
            <div
              key={t.id}
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 10,
                padding: "14px 16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: "#18181b",
                    }}
                  >
                    {t.name}
                  </p>
                  <p
                    style={{
                      margin: "2px 0 0",
                      fontSize: 11.5,
                      color: "#a1a1aa",
                    }}
                  >
                    {t.department_name}
                  </p>
                </div>
                <button
                  onClick={() => setMemberModal(t)}
                  style={{
                    fontSize: 12,
                    color: "#6366f1",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    flexShrink: 0,
                  }}
                >
                  Gestionar
                </button>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {t.members?.length === 0 ? (
                  <span style={{ fontSize: 11.5, color: "#a1a1aa" }}>
                    Sin miembros
                  </span>
                ) : (
                  t.members?.map((m) => (
                    <span
                      key={m.id}
                      style={{
                        fontSize: 11.5,
                        padding: "2px 8px",
                        borderRadius: 99,
                        background: "#f4f4f5",
                        color: "#18181b",
                      }}
                    >
                      {m.name}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {modal === "create" && (
        <Modal title="Nuevo equipo" onClose={() => setModal(null)}>
          <form onSubmit={handleCreate}>
            <FormField label="Nombre">
              <input
                className="adm-input"
                style={inputStyle}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Departamento">
              <select
                className="adm-input"
                style={inputStyle}
                value={form.department_id}
                onChange={(e) =>
                  setForm((p) => ({ ...p, department_id: e.target.value }))
                }
                required
              >
                <option value="">Selecciona departamento</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </FormField>
            <SubmitBtn
              loading={createMutation.isPending}
              label="Crear equipo"
            />
          </form>
        </Modal>
      )}

      {memberModal && (
        <Modal
          title={`Equipo: ${memberModal.name}`}
          onClose={() => setMemberModal(null)}
        >
          <p style={{ margin: "0 0 10px", fontSize: 12, color: "#a1a1aa" }}>
            Miembros actuales
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              marginBottom: 16,
            }}
          >
            {memberModal.members?.length === 0 ? (
              <EmptyState text="Sin miembros" />
            ) : (
              memberModal.members?.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "7px 10px",
                    background: "#fafafa",
                    borderRadius: 8,
                  }}
                >
                  <span style={{ fontSize: 13, color: "#18181b" }}>
                    {m.name}
                  </span>
                  <button
                    onClick={() =>
                      removeMemberMutation.mutate({
                        teamId: memberModal.id,
                        userId: m.id,
                      })
                    }
                    style={{
                      fontSize: 11.5,
                      color: "#dc2626",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              ))
            )}
          </div>
          {availableAgents.length > 0 && (
            <>
              <p style={{ margin: "0 0 8px", fontSize: 12, color: "#a1a1aa" }}>
                Agregar agente
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <select
                  style={{ ...inputStyle, flex: 1 }}
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                >
                  <option value="">Selecciona agente</option>
                  {availableAgents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() =>
                    selectedAgent &&
                    addMemberMutation.mutate({
                      teamId: memberModal.id,
                      user_id: selectedAgent,
                    })
                  }
                  disabled={!selectedAgent || addMemberMutation.isPending}
                  style={{
                    padding: "7px 14px",
                    background: "#18181b",
                    color: "#fff",
                    border: "none",
                    borderRadius: 7,
                    fontSize: 12.5,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Agregar
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}

const DAYS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

function BusinessHoursTab({ addToast }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    start_time: "",
    end_time: "",
    is_active: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["business-hours"],
    queryFn: async () => (await api.get("/business-hours")).data,
  });

  const hours = data?.businessHours || [];

  // Rellenar los 7 días aunque no existan en BD
  const allDays = Array.from({ length: 7 }, (_, i) => {
    return (
      hours.find((h) => h.day_of_week === i) || {
        day_of_week: i,
        is_active: false,
      }
    );
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/business-hours/${id}`, d),
    onSuccess: () => {
      qc.invalidateQueries(["business-hours"]);
      setModal(null);
      addToast("Horario actualizado");
    },
    onError: () => addToast("Error al actualizar", "error"),
  });

  const openEdit = (h) => {
    setForm({
      start_time: h.start_time?.slice(0, 5) || "09:00",
      end_time: h.end_time?.slice(0, 5) || "18:00",
      is_active: h.is_active ?? false,
    });
    setModal(h);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate({ id: modal.id, ...form });
  };

  const toggleActive = (h) => {
    if (!h.id)
      return addToast("Este día no tiene horario configurado", "error");
    updateMutation.mutate({
      id: h.id,
      start_time: h.start_time,
      end_time: h.end_time,
      is_active: !h.is_active,
    });
  };

  return (
    <>
      <div
        style={{
          background: "#fff",
          border: "1px solid #e4e4e7",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "130px 120px 120px 100px 80px",
            padding: "8px 16px",
            background: "#fafafa",
            borderBottom: "1px solid #f4f4f5",
          }}
        >
          {["Día", "Inicio", "Fin", "Estado", ""].map((h) => (
            <span
              key={h}
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                color: "#a1a1aa",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {h}
            </span>
          ))}
        </div>

        {isLoading ? (
          <p style={{ padding: 16, fontSize: 13, color: "#a1a1aa" }}>
            Cargando...
          </p>
        ) : (
          allDays.map((h, i) => (
            <div
              key={h.day_of_week}
              style={{
                display: "grid",
                gridTemplateColumns: "130px 120px 120px 100px 80px",
                padding: "12px 16px",
                borderBottom: i < 6 ? "1px solid #f9f9f9" : "none",
                alignItems: "center",
              }}
            >
              {/* Día */}
              <span style={{ fontSize: 13, fontWeight: 500, color: "#18181b" }}>
                {DAYS[h.day_of_week]}
              </span>

              {/* Inicio */}
              <span
                style={{
                  fontSize: 13,
                  color: h.is_active ? "#18181b" : "#a1a1aa",
                }}
              >
                {h.start_time ? h.start_time.slice(0, 5) : "—"}
              </span>

              {/* Fin */}
              <span
                style={{
                  fontSize: 13,
                  color: h.is_active ? "#18181b" : "#a1a1aa",
                }}
              >
                {h.end_time ? h.end_time.slice(0, 5) : "—"}
              </span>

              {/* Toggle activo */}
              <div>
                <button
                  onClick={() => toggleActive(h)}
                  disabled={!h.id || updateMutation.isPending}
                  style={{
                    width: 36,
                    height: 20,
                    borderRadius: 99,
                    border: "none",
                    cursor: h.id ? "pointer" : "not-allowed",
                    background: h.is_active ? "#18181b" : "#e4e4e7",
                    position: "relative",
                    transition: "background 0.2s",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: 3,
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: "#fff",
                      transition: "left 0.2s",
                      left: h.is_active ? 19 : 3,
                    }}
                  />
                </button>
              </div>

              {/* Editar */}
              <button
                onClick={() => h.id && openEdit(h)}
                disabled={!h.id}
                style={{
                  fontSize: 12,
                  color: h.id ? "#6366f1" : "#d4d4d8",
                  background: "none",
                  border: "none",
                  cursor: h.id ? "pointer" : "default",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Editar
              </button>
            </div>
          ))
        )}
      </div>

      <p style={{ margin: "10px 0 0", fontSize: 11.5, color: "#a1a1aa" }}>
        Los días sin configuración (sábado/domingo) no cuentan como horas
        hábiles para el SLA.
      </p>

      {modal && (
        <Modal
          title={`Editar horario — ${DAYS[modal.day_of_week]}`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSubmit}>
            <FormField label="Hora de inicio">
              <input
                className="adm-input"
                type="time"
                style={inputStyle}
                value={form.start_time}
                onChange={(e) =>
                  setForm((p) => ({ ...p, start_time: e.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Hora de fin">
              <input
                className="adm-input"
                type="time"
                style={inputStyle}
                value={form.end_time}
                onChange={(e) =>
                  setForm((p) => ({ ...p, end_time: e.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Estado">
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_active: e.target.checked }))
                  }
                />
                Día hábil activo
              </label>
            </FormField>
            <SubmitBtn loading={updateMutation.isPending} label="Guardar" />
          </form>
        </Modal>
      )}
    </>
  );
}

// ── Componente principal ───────────────────────────────────────────────────
const TABS = [
  { key: "users", label: "Usuarios" },
  { key: "departments", label: "Departamentos" },
  { key: "categories", label: "Categorías" },
  { key: "sla", label: "Políticas SLA" },
  { key: "teams", label: "Equipos" },
  { key: "businessHours", label: "Horarios hábiles" },
];

export default function Admin() {
  const [tab, setTab] = useState("users");
  const { toasts, addToast } = useToast();

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        .adm-input:focus { border-color: #a1a1aa !important; }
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
            Administración
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "#a1a1aa" }}>
            Gestión de usuarios, departamentos, categorías, SLA y equipos
          </p>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 2,
            marginBottom: 20,
            background: "#f4f4f5",
            borderRadius: 10,
            padding: 4,
            width: "fit-content",
          }}
        >
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: "6px 14px",
                borderRadius: 7,
                border: "none",
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 12.5,
                fontWeight: 500,
                transition: "all 0.15s",
                background: tab === t.key ? "#fff" : "transparent",
                color: tab === t.key ? "#18181b" : "#71717a",
                boxShadow:
                  tab === t.key ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Contenido */}
        {tab === "users" && <UsersTab addToast={addToast} />}
        {tab === "departments" && <DepartmentsTab addToast={addToast} />}
        {tab === "categories" && <CategoriesTab addToast={addToast} />}
        {tab === "sla" && <SLATab addToast={addToast} />}
        {tab === "teams" && <TeamsTab addToast={addToast} />}
        {tab === "businessHours" && <BusinessHoursTab addToast={addToast} />}
      </div>

      <Toast toasts={toasts} />
    </Layout>
  );
}
