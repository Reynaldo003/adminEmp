// src/pages/LoginPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login, isLoggedIn } from "../lib/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("contadora");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Si ya hay sesión, redirige directo
  useEffect(() => {
    if (isLoggedIn()) {
      navigate("/empleados", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      await login(username.trim(), password);
      navigate("/empleados", { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err?.data?.detail || "Usuario o contraseña incorrectos."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(circle_at_top,_#1e293b,_#020617)] flex items-center justify-center px-4">
      <div className="w-full max-w-5xl grid md:grid-cols-[1.1fr,1fr] rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/70 backdrop-blur-xl shadow-[0_25px_80px_rgba(15,23,42,0.9)]">
        {/* Panel izquierdo: branding */}
        <div className="relative hidden md:flex flex-col justify-between px-10 py-10 bg-gradient-to-br from-indigo-600 via-sky-500 to-emerald-500 text-slate-50">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.25),_transparent_55%)] pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-11 w-11 rounded-2xl bg-slate-900/70 flex items-center justify-center shadow-lg shadow-slate-900/40">
                <span className="text-lg font-black tracking-tight">MSVO</span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-200/80">
                  Multiservicios Valle de Orizaba
                </p>
                <p className="text-sm font-semibold">Control de personal</p>
              </div>
            </div>

            <h2 className="text-3xl font-semibold leading-tight mb-3">
              Panel seguro para{" "}
              <span className="font-bold">contabilidad y nómina</span>.
            </h2>
            <p className="text-sm text-slate-100/85 max-w-md">
              Consulta, registra y administra la información del personal de
              forma centralizada. Acceso restringido únicamente al área
              administrativa.
            </p>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-3 gap-3 text-xs">
            <InfoBadge label="Cifrado" value="Conexión segura" />
            <InfoBadge label="Acceso" value="Solo contadora" />
            <InfoBadge label="Disponibilidad" value="24 / 7" />
          </div>
        </div>

        {/* Panel derecho: formulario */}
        <div className="px-8 py-8 md:px-10 md:py-10 bg-slate-950/80">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              {/* PON AQUÍ TU LOGO REAL (archivo en /public/msvo-logo.png) */}
              <img
                src="src/assets/logoEmpresa2.png"
                alt="Logo MSVO"
                className="h-9 w-auto rounded-md object-contain bg-slate-900/40 px-2 py-1 border border-slate-800"
              />
              <div className="md:hidden">
                <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                  MSVO · Personal
                </p>
                <p className="text-sm font-semibold text-slate-100">
                  Control de personal
                </p>
              </div>
            </div>
            <span className="text-[10px] text-slate-500 border border-slate-800 rounded-full px-3 py-1 bg-slate-900/80">
              Acceso restringido
            </span>
          </div>

          <h1 className="text-xl md:text-2xl font-semibold text-slate-50 mb-1">
            Inicia sesión
          </h1>
          <p className="text-xs text-slate-400 mb-6">
            Usa tu usuario asignado por el área de sistemas. No compartas tus
            credenciales con terceros.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Usuario
              </label>
              <input
                type="text"
                className="w-full rounded-xl bg-slate-900/70 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 shadow-sm shadow-black/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-500"
                placeholder="usuario"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Contraseña
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full rounded-xl bg-slate-900/70 border border-slate-700 px-3 pr-10 py-2.5 text-sm text-slate-50 shadow-sm shadow-black/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-500"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />

                {/* Ojito */}
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200"
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  {/* Icono sencillo en SVG */}
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-5 0-9-4-10-8 0-1.07.25-2.09.7-3.01" />
                      <path d="M3 3l18 18" />
                      <path d="M10.58 10.58A2 2 0 0 0 13.42 13.4" />
                      <path d="M9.88 5.09A9.12 9.12 0 0 1 12 5c5 0 9 4 10 8a10.78 10.78 0 0 1-1.65 3.35" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12S4 5 12 5s11 7 11 7-3 7-11 7S1 12 1 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <p className="mt-1 text-[10px] text-slate-500">
                Usuario por defecto: <span className="font-mono">contadora</span>
              </p>
            </div>

            {errorMsg && (
              <p className="text-[11px] text-rose-400 bg-rose-950/40 border border-rose-800/60 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-slate-50 py-2.5 text-sm font-semibold shadow-lg shadow-indigo-500/35 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Ingresando..." : "Iniciar sesión"}
            </button>

            <p className="text-[10px] text-slate-500 mt-3">
              Al ingresar aceptas el uso de esta herramienta solo para fines
              administrativos internos de MSVO.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function InfoBadge({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-900/25 border border-slate-200/20 px-3 py-2 backdrop-blur">
      <p className="text-[10px] uppercase tracking-[0.16em] text-slate-100/80">
        {label}
      </p>
      <p className="text-xs font-semibold text-slate-50 mt-0.5">{value}</p>
    </div>
  );
}
