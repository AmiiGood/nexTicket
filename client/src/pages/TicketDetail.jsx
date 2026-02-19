import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Layout from "../components/Layout";
import useToast from "../hooks/useToast";
import Toast from "../components/Toast";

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

function Badge({ config }) {
  return (
    <span
      style={{
        fontSize: 11.5,
        fontWeight: 500,
        padding: "3px 9px",
        borderRadius: 99,
        background: config.bg,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  );
}

function Avatar({ name, size = 28 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #818cf8, #6366f1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: size * 0.38,
        fontWeight: 600,
        flexShrink: 0,
      }}
    >
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [comment, setComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [editAssigned, setEditAssigned] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const { toasts, addToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["ticket", id],
    queryFn: async () => {
      const res = await api.get(`/tickets/${id}`);
      setEditStatus(res.data.ticket.status);
      setEditPriority(res.data.ticket.priority);
      setEditAssigned(res.data.ticket.assigned_to || "");
      return res.data;
    },
  });

  const { data: agentsData } = useQuery({
    queryKey: ["agents"],
    queryFn: async () => (await api.get("/users?role=agent")).data,
    enabled: user?.role !== "client",
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => api.put(`/tickets/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(["ticket", id]);
      addToast("Cambios guardados correctamente");
    },
    onError: () => addToast("Error al guardar cambios", "error"),
  });

  const commentMutation = useMutation({
    mutationFn: (payload) => api.post(`/tickets/${id}/comments`, payload),
    onSuccess: () => {
      setComment("");
      queryClient.invalidateQueries(["ticket", id]);
      addToast("Comentario agregado");
    },
    onError: () => addToast("Error al agregar comentario", "error"),
  });

  const { data: attachData, refetch: refetchAttach } = useQuery({
    queryKey: ["attachments", id],
    queryFn: async () => (await api.get(`/tickets/${id}/attachments`)).data,
  });

  const attachments = attachData?.attachments || [];

  const handleUpdate = () => {
    updateMutation.mutate({
      status: editStatus,
      priority: editPriority,
      assigned_to: editAssigned || null,
    });
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    commentMutation.mutate({ content: comment, is_internal: isInternal });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      await api.post(`/tickets/${id}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      refetchAttach();
      addToast("Archivo adjuntado");
    } catch (err) {
      addToast(
        err.response?.data?.message || "Error al subir archivo",
        "error",
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (attachId) => {
    try {
      await api.delete(`/tickets/${id}/attachments/${attachId}`);
      refetchAttach();
      addToast("Archivo eliminado");
    } catch {
      addToast("Error al eliminar", "error");
    }
  };

  const handleDownload = (attachId, originalName) => {
    api
      .get(`/tickets/${id}/attachments/${attachId}/download`, {
        responseType: "blob",
      })
      .then((res) => {
        const url = URL.createObjectURL(res.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = originalName;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => addToast("Error al descargar", "error"));
  };

  const handlePreview = async (a) => {
    try {
      const res = await api.get(`/tickets/${id}/attachments/${a.id}/download`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      setPreview({ url, name: a.original_name || a.filename });
    } catch {
      addToast("Error al cargar preview", "error");
    }
  };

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

  const ticket = data?.ticket;
  const comments = data?.comments || [];
  const agents = agentsData?.users || [];
  const sc = statusConfig[ticket?.status] || statusConfig.open;
  const pc = priorityConfig[ticket?.priority] || priorityConfig.medium;
  const canEdit = user?.role !== "client";
  const isDirty =
    editStatus !== ticket?.status ||
    editPriority !== ticket?.priority ||
    editAssigned !== (ticket?.assigned_to || "");

  function FileIcon({ mime }) {
    if (mime?.startsWith("image/")) return "🖼️";
    if (mime?.includes("pdf")) return "📄";
    if (mime?.includes("word")) return "📝";
    if (mime?.includes("excel") || mime?.includes("sheet")) return "📊";
    return "📎";
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <Layout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        .detail-select {
          width: 100%; padding: 7px 10px; border: 1px solid #e4e4e7; border-radius: 7px;
          font-size: 12.5px; color: #18181b; background: #fff; outline: none;
          font-family: 'DM Sans', sans-serif; cursor: pointer; transition: border-color 0.15s;
        }
        .detail-select:focus { border-color: #a1a1aa; }
        .comment-box { transition: border-color 0.15s; }
        .comment-box:focus { border-color: #a1a1aa; outline: none; }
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
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 2,
              }}
            >
              <span
                style={{
                  fontSize: 11.5,
                  color: "#a1a1aa",
                  fontFamily: "monospace",
                }}
              >
                #{ticket?.id.slice(0, 8).toUpperCase()}
              </span>
              <Badge config={sc} />
              <Badge config={pc} />
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 18,
                fontWeight: 600,
                color: "#18181b",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {ticket?.title}
            </h1>
          </div>
        </div>

        {/* Layout 2 columnas */}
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
            {/* Descripción */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 12,
                padding: "18px 20px",
              }}
            >
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#a1a1aa",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Descripción
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: "#374151",
                  lineHeight: 1.7,
                }}
              >
                {ticket?.description || (
                  <span style={{ color: "#a1a1aa" }}>Sin descripción</span>
                )}
              </p>
            </div>

            {/* Comentarios */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 12,
                padding: "18px 20px",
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
                Comentarios ({comments.length})
              </p>

              {/* Lista */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  marginBottom: comments.length ? 18 : 0,
                }}
              >
                {comments.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: "#a1a1aa" }}>
                    Sin comentarios aún
                  </p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} style={{ display: "flex", gap: 10 }}>
                      <Avatar name={c.user_name} size={30} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 12.5,
                              fontWeight: 500,
                              color: "#18181b",
                            }}
                          >
                            {c.user_name}
                          </span>
                          {c.is_internal && (
                            <span
                              style={{
                                fontSize: 10.5,
                                padding: "1px 7px",
                                borderRadius: 99,
                                background: "#fef3c7",
                                color: "#d97706",
                                fontWeight: 500,
                              }}
                            >
                              Interno
                            </span>
                          )}
                          <span
                            style={{
                              fontSize: 11,
                              color: "#a1a1aa",
                              marginLeft: "auto",
                            }}
                          >
                            {new Date(c.created_at).toLocaleString("es-MX", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <div
                          style={{
                            background: c.is_internal ? "#fffbeb" : "#f9f9f9",
                            border: `1px solid ${c.is_internal ? "#fde68a" : "#f4f4f5"}`,
                            borderRadius: "0 8px 8px 8px",
                            padding: "10px 12px",
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              fontSize: 13,
                              color: "#374151",
                              lineHeight: 1.6,
                            }}
                          >
                            {c.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Form comentario */}
              <div
                style={{
                  borderTop: comments.length ? "1px solid #f4f4f5" : "none",
                  paddingTop: comments.length ? 16 : 0,
                }}
              >
                <form onSubmit={handleComment}>
                  <textarea
                    className="comment-box"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Escribe un comentario..."
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #e4e4e7",
                      borderRadius: 8,
                      fontSize: 13,
                      fontFamily: "'DM Sans', sans-serif",
                      color: "#18181b",
                      resize: "vertical",
                      boxSizing: "border-box",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: 8,
                    }}
                  >
                    {canEdit && (
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12.5,
                          color: "#71717a",
                          cursor: "pointer",
                          userSelect: "none",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isInternal}
                          onChange={(e) => setIsInternal(e.target.checked)}
                          style={{ cursor: "pointer" }}
                        />
                        Nota interna
                      </label>
                    )}
                    <button
                      type="submit"
                      disabled={!comment.trim() || commentMutation.isPending}
                      style={{
                        marginLeft: "auto",
                        padding: "7px 16px",
                        background: "#18181b",
                        color: "#fff",
                        border: "none",
                        borderRadius: 7,
                        fontSize: 12.5,
                        fontWeight: 500,
                        cursor:
                          !comment.trim() || commentMutation.isPending
                            ? "not-allowed"
                            : "pointer",
                        opacity: !comment.trim() ? 0.4 : 1,
                        fontFamily: "'DM Sans', sans-serif",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        transition: "opacity 0.15s",
                      }}
                    >
                      {commentMutation.isPending && (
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
                      {commentMutation.isPending ? "Enviando..." : "Comentar"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            {/* Adjuntos */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 12,
                padding: "18px 20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 14,
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#a1a1aa",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  Adjuntos ({attachments.length})
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "5px 12px",
                    background: "#18181b",
                    color: "#fff",
                    border: "none",
                    borderRadius: 7,
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  {uploading ? (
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
                  ) : (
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
                  )}
                  {uploading ? "Subiendo..." : "Adjuntar"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  style={{ display: "none" }}
                  onChange={handleFileUpload}
                  accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                />
              </div>

              {attachments.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: "#a1a1aa" }}>
                  Sin archivos adjuntos
                </p>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {attachments.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "8px 10px",
                        background: "#fafafa",
                        border: "1px solid #f4f4f5",
                        borderRadius: 8,
                      }}
                    >
                      {/* Thumbnail si es imagen, icono si no */}
                      {a.mime_type?.startsWith("image/") ? (
                        <img
                          src={`data:${a.mime_type};base64,`}
                          onClick={() => handlePreview(a)}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 6,
                            objectFit: "cover",
                            cursor: "pointer",
                            background: "#e4e4e7",
                            flexShrink: 0,
                          }}
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: 20, flexShrink: 0 }}>
                          {FileIcon({ mime: a.mime_type })}
                        </span>
                      )}

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          style={{
                            margin: 0,
                            fontSize: 12.5,
                            fontWeight: 500,
                            color: "#18181b",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {a.original_name || a.filename}
                        </p>
                        <p
                          style={{ margin: 0, fontSize: 11, color: "#a1a1aa" }}
                        >
                          {formatBytes(a.size_bytes)} · {a.uploaded_by_name}
                        </p>
                      </div>

                      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                        {a.mime_type?.startsWith("image/") && (
                          <button
                            onClick={() => handlePreview(a)}
                            style={{
                              fontSize: 11.5,
                              color: "#18181b",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              fontFamily: "'DM Sans', sans-serif",
                            }}
                          >
                            Ver
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleDownload(a.id, a.original_name || a.filename)
                          }
                          style={{
                            fontSize: 11.5,
                            color: "#6366f1",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            fontFamily: "'DM Sans', sans-serif",
                          }}
                        >
                          Descargar
                        </button>
                        <button
                          onClick={() => handleDelete(a.id)}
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
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Columna derecha — detalles */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Info */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e4e4e7",
                borderRadius: 12,
                padding: "18px 18px",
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
                  {
                    label: "Departamento",
                    value: ticket?.department_name || "—",
                  },
                  { label: "Categoría", value: ticket?.category_name || "—" },
                  { label: "Creado por", value: ticket?.created_by_name },
                  {
                    label: "Creado",
                    value: new Date(ticket?.created_at).toLocaleString(
                      "es-MX",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    ),
                  },
                  {
                    label: "Actualizado",
                    value: new Date(ticket?.updated_at).toLocaleString(
                      "es-MX",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    ),
                  },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    style={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <span style={{ fontSize: 11, color: "#a1a1aa" }}>
                      {label}
                    </span>
                    <span
                      style={{
                        fontSize: 12.5,
                        color: "#18181b",
                        fontWeight: 500,
                      }}
                    >
                      {value}
                    </span>
                  </div>
                ))}

                {/* SLA */}
                {ticket?.sla_resolution_due_at && (
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <span style={{ fontSize: 11, color: "#a1a1aa" }}>
                      SLA vence
                    </span>
                    <span
                      style={{
                        fontSize: 12.5,
                        fontWeight: 500,
                        color:
                          new Date(ticket.sla_resolution_due_at) < new Date()
                            ? "#dc2626"
                            : "#18181b",
                      }}
                    >
                      {new Date(ticket.sla_resolution_due_at).toLocaleString(
                        "es-MX",
                        {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </span>
                    {ticket.sla_breached && (
                      <span
                        style={{
                          fontSize: 11,
                          color: "#dc2626",
                          fontWeight: 500,
                        }}
                      >
                        SLA incumplido
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Edición — solo agentes y admins */}
            {canEdit && (
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: 12,
                  padding: "18px 18px",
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
                  Gestión
                </p>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: "#a1a1aa",
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      Estado
                    </label>
                    <select
                      className="detail-select"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      {Object.entries(statusConfig).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: "#a1a1aa",
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      Prioridad
                    </label>
                    <select
                      className="detail-select"
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value)}
                    >
                      {Object.entries(priorityConfig).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: "#a1a1aa",
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      Asignar a
                    </label>
                    <select
                      className="detail-select"
                      value={editAssigned}
                      onChange={(e) => setEditAssigned(e.target.value)}
                    >
                      <option value="">Sin asignar</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isDirty && (
                    <button
                      onClick={handleUpdate}
                      disabled={updateMutation.isPending}
                      style={{
                        width: "100%",
                        padding: "8px",
                        background: "#18181b",
                        color: "#fff",
                        border: "none",
                        borderRadius: 7,
                        fontSize: 12.5,
                        fontWeight: 500,
                        cursor: updateMutation.isPending
                          ? "not-allowed"
                          : "pointer",
                        fontFamily: "'DM Sans', sans-serif",
                        marginTop: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        transition: "opacity 0.15s",
                      }}
                    >
                      {updateMutation.isPending && (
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
                      {updateMutation.isPending
                        ? "Guardando..."
                        : "Guardar cambios"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {preview && (
        <div
          onClick={() => {
            URL.revokeObjectURL(preview.url);
            setPreview(null);
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 300,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              maxWidth: 800,
              marginBottom: 10,
            }}
          >
            <span style={{ fontSize: 13, color: "#fff", fontWeight: 500 }}>
              {preview.name}
            </span>
            <button
              onClick={() => {
                URL.revokeObjectURL(preview.url);
                setPreview(null);
              }}
              style={{
                background: "rgba(255,255,255,0.15)",
                border: "none",
                borderRadius: 6,
                color: "#fff",
                cursor: "pointer",
                padding: "4px 10px",
                fontSize: 13,
              }}
            >
              Cerrar
            </button>
          </div>
          <img
            src={preview.url}
            alt={preview.name}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "100%",
              maxHeight: "80vh",
              borderRadius: 10,
              objectFit: "contain",
              boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
            }}
          />
        </div>
      )}
      <Toast toasts={toasts} />
    </Layout>
  );
}
