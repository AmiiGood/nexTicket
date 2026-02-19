import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ fontFamily: "'DM Sans', sans-serif" }}
      className="min-h-screen flex bg-white"
    >
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');

        .input-field {
          width: 100%;
          padding: 11px 14px;
          border: 1px solid #e2e2e2;
          border-radius: 8px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #111;
          background: #fff;
          transition: border-color 0.15s, box-shadow 0.15s;
          outline: none;
        }
        .input-field:focus {
          border-color: #111;
          box-shadow: 0 0 0 3px rgba(0,0,0,0.06);
        }
        .input-field::placeholder { color: #aaa; }

        .btn-primary {
          width: 100%;
          padding: 12px;
          background: #111;
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s;
        }
        .btn-primary:hover { background: #333; }
        .btn-primary:active { transform: scale(0.99); }
        .btn-primary:disabled { background: #999; cursor: not-allowed; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.5s ease both; }
        .fade-up-1 { animation-delay: 0.05s; }
        .fade-up-2 { animation-delay: 0.1s; }
        .fade-up-3 { animation-delay: 0.15s; }
        .fade-up-4 { animation-delay: 0.2s; }
        .fade-up-5 { animation-delay: 0.25s; }
      `}</style>

      <div className="w-full lg:w-5/12 flex flex-col justify-between px-10 py-10 lg:px-16">
        {/* Logo */}
        <div className="fade-up">
          <span
            style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 22,
              letterSpacing: "-0.5px",
            }}
            className="text-gray-900"
          >
            Nex<span className="text-indigo-600">Ticket</span>
          </span>
        </div>

        {/* Form block */}
        <div className="max-w-sm w-full mx-auto">
          <div className="fade-up fade-up-1 mb-8">
            <h1
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: 32,
                lineHeight: 1.2,
              }}
              className="text-gray-900 mb-2"
            >
              Bienvenido de vuelta
            </h1>
            <p className="text-sm text-gray-400">
              Ingresa tus credenciales para continuar
            </p>
          </div>

          {error && (
            <div className="fade-up mb-5 px-4 py-3 bg-red-50 border border-red-100 text-red-500 text-sm rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="fade-up fade-up-2">
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="correo@empresa.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="fade-up fade-up-3">
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contraseña
                </label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="input-field"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#aaa",
                    padding: 0,
                  }}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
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
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="fade-up fade-up-4 pt-1">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? "Iniciando sesión..." : "Iniciar sesión"}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <p className="fade-up fade-up-5 text-xs text-gray-300">
          © {new Date().getFullYear()} NexTicket. Todos los derechos reservados.
        </p>
      </div>

      <div className="hidden lg:block lg:w-7/12 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1541746972996-4e0b0f43e02a?auto=format&fit=crop&w=1400&q=80"
          alt="Office"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.1) 100%)",
          }}
        />

        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-xs uppercase tracking-widest text-white/60 mb-3">
            Sistema de Tickets
          </p>
          <h2
            style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 42,
              lineHeight: 1.15,
            }}
          >
            Resuelve tickets.
            <br />
            <span style={{ fontStyle: "italic" }}>Sin fricción.</span>
          </h2>
        </div>
      </div>
    </div>
  );
}
