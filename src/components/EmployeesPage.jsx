// src/pages/EmployeesPage.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  listEmployees,
  terminateEmployee,
  exportEmployees,
  resolveImageUrl,
  deleteEmployee,
  logout,
} from "../lib/api";
import EmployeeForm from "../components/EmployeeForm";

// Helper para formatear fechas
function formatDate(value, { withTime = false } = {}) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  const options = withTime
    ? {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    : {
        day: "2-digit",
        month: "short",
        year: "numeric",
      };

  return d
    .toLocaleString("es-MX", options)
    .replace(".", "")
    .replace(",", "");
}

export default function EmployeesPage() {
  const navigate = useNavigate();

  const [status, setStatus] = useState("active"); // "active" | "terminated"
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    position: "",
    hiredFrom: "",
    hiredTo: "",
    ordering: "-hired_at",
  });

  const [summary, setSummary] = useState({
    active: 0,
    terminated: 0,
  });

  const [current, setCurrent] = useState(null); // empleado seleccionado
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const totalRecords = summary.active + summary.terminated;

  // --------- Carga de lista ----------
  const load = async () => {
    try {
      setLoading(true);
      const data = await listEmployees({
        status,
        search,
        page,
        position: filters.position,
        hiredFrom: filters.hiredFrom,
        hiredTo: filters.hiredTo,
        ordering: filters.ordering,
      });
      setItems(data.results || []);
      setCount(data.count || 0);
      setCurrent(null);
    } catch (e) {
      console.error("Error listando empleados:", e);
    } finally {
      setLoading(false);
    }
  };

  // --------- Resumen global ----------
  const loadSummary = async () => {
    try {
      const [activos, bajas] = await Promise.all([
        listEmployees({ status: "active", page: 1 }),
        listEmployees({ status: "terminated", page: 1 }),
      ]);
      setSummary({
        active: activos.count || 0,
        terminated: bajas.count || 0,
      });
    } catch (e) {
      console.error("Error cargando resumen:", e);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, page]);

  useEffect(() => {
    loadSummary();
  }, []);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const onFiltersChange = (partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const applyFilters = () => {
    setPage(1);
    load();
  };

  const clearFilters = () => {
    setFilters({
      position: "",
      hiredFrom: "",
      hiredTo: "",
      ordering: "-hired_at",
    });
    setPage(1);
    load();
  };

  const openProfile = (emp) => {
    setCurrent(emp);
  };

  const handleTerminate = async (emp) => {
    const reason = window.prompt(
      `Motivo de baja para ${emp.first_name} ${emp.last_name}:`
    );
    if (!reason || !reason.trim()) return;

    try {
      const updated = await terminateEmployee(emp.id, reason.trim());
      setStatus("terminated");
      setPage(1);
      setCurrent(updated);
      loadSummary();
    } catch (e) {
      console.error("Error al dar de baja:", e);
      alert("No se pudo dar de baja al empleado.");
    }
  };

  const handleDelete = async (emp) => {
    const ok = window.confirm(
      `¿Eliminar definitivamente a ${emp.first_name} ${emp.last_name}?\n\nEsta acción no se puede deshacer.`
    );
    if (!ok) return;

    try {
      await deleteEmployee(emp.id);
      // Si el que está abierto es el mismo, limpiamos panel derecho
      setCurrent((prev) => (prev && prev.id === emp.id ? null : prev));
      await load();
      await loadSummary();
    } catch (e) {
      console.error("Error eliminando empleado:", e);
      alert("No se pudo eliminar el registro.");
    }
  };

  const handleNew = () => {
    setEditingId(null);
    setShowForm(true);
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditingId(null);
    load();
    loadSummary();
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const commonExportFilters = {
    search,
    position: filters.position,
    hiredFrom: filters.hiredFrom,
    hiredTo: filters.hiredTo,
    ordering: filters.ordering,
  };

  const handleExport = () => {
    // Exporta con el status actual y todos los filtros aplicados
    exportEmployees(status, commonExportFilters);
  };

  return (
    <div className="h-screen flex bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col py-6 px-4">
        <div className="mb-8">
          <h1 className="text-lg font-semibold">MSVO · Personal</h1>
        </div>

        <nav className="space-y-2 text-sm">
          <button
            onClick={() => {
              setStatus("active");
              setPage(1);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl transition ${
              status === "active"
                ? "bg-slate-100 text-slate-900 font-semibold"
                : "hover:bg-slate-800"
            }`}
          >
            Empleados vigentes
          </button>
          <button
            onClick={() => {
              setStatus("terminated");
              setPage(1);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl transition ${
              status === "terminated"
                ? "bg-slate-100 text-slate-900 font-semibold"
                : "hover:bg-slate-800"
            }`}
          >
            Empleados dados de baja
          </button>
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        {/* Tabs superiores + cerrar sesión */}
        <header className="border-b bg-white px-8 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Control de personal</h2>

          <div className="flex items-center gap-3">
            {/* Botón Cerrar sesión pegado a la esquina derecha */}
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition"
            >
              Cerrar sesión
            </button>

            <div className="flex rounded-xl border bg-slate-100 overflow-hidden">
              <button
                onClick={() => {
                  setStatus("active");
                  setPage(1);
                }}
                className={`px-4 py-2 text-sm font-medium ${
                  status === "active"
                    ? "bg-slate-900 text-white"
                    : "text-slate-700"
                }`}
              >
                Vigentes
              </button>
              <button
                onClick={() => {
                  setStatus("terminated");
                  setPage(1);
                }}
                className={`px-4 py-2 text-sm font-medium ${
                  status === "terminated"
                    ? "bg-slate-900 text-white"
                    : "text-slate-700"
                }`}
              >
                Dados de baja
              </button>
              <button
                onClick={handleNew}
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Nuevo empleado
              </button>
            </div>
          </div>
        </header>

        {/* Contenido principal */}
        <div className="flex-1 flex flex-col px-8 py-4 gap-4 overflow-hidden">
          {/* Mini dashboard */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <DashboardCard
              label="Empleados vigentes"
              subtitle="En nómina actualmente"
              value={summary.active}
              total={totalRecords}
              gradient="from-emerald-500/15 via-emerald-500/5 to-white"
              barColor="bg-emerald-500"
              onClick={() =>
                exportEmployees("active", commonExportFilters)
              }
            />
            <DashboardCard
              label="Empleados dados de baja"
              subtitle="Histórico de bajas registradas"
              value={summary.terminated}
              total={totalRecords}
              gradient="from-rose-500/15 via-rose-500/5 to-white"
              barColor="bg-rose-500"
              onClick={() =>
                exportEmployees("terminated", commonExportFilters)
              }
            />
            <DashboardCard
              label="Total registros"
              subtitle="Vigentes + dados de baja"
              value={totalRecords}
              total={totalRecords}
              gradient="from-sky-500/15 via-sky-500/5 to-white"
              barColor="bg-sky-500"
              onClick={() => exportEmployees(null, commonExportFilters)}
            />
          </section>

          <div className="flex-1 flex gap-4 overflow-hidden">
            {/* Columna izquierda: lista + filtros */}
            <section className="flex-1 flex flex-col overflow-hidden">
              {/* Buscador + exportar */}
              <form
                onSubmit={onSearchSubmit}
                className="mb-2 flex gap-2 items-center w-full"
              >
                <input
                  className="input flex-1 bg-slate-50"
                  placeholder="Buscar nombre, CURP, RFC, cargo, código..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="submit" className="btn-ghost">
                  Buscar
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleExport}
                >
                  Exportar Excel
                </button>
              </form>

              {/* Filtros avanzados */}
              <div className="mb-3 grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase text-slate-500 font-semibold">
                    Puesto
                  </span>
                  <input
                    className="input h-8 text-xs"
                    placeholder="Ej. electricista"
                    value={filters.position}
                    onChange={(e) =>
                      onFiltersChange({ position: e.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase text-slate-500 font-semibold">
                    Desde contratación
                  </span>
                  <input
                    type="date"
                    className="input h-8 text-xs"
                    value={filters.hiredFrom}
                    onChange={(e) =>
                      onFiltersChange({ hiredFrom: e.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase text-slate-500 font-semibold">
                    Hasta contratación
                  </span>
                  <input
                    type="date"
                    className="input h-8 text-xs"
                    value={filters.hiredTo}
                    onChange={(e) =>
                      onFiltersChange({ hiredTo: e.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase text-slate-500 font-semibold">
                    Ordenar por
                  </span>
                  <select
                    className="input h-8 text-xs"
                    value={filters.ordering}
                    onChange={(e) =>
                      onFiltersChange({ ordering: e.target.value })
                    }
                  >
                    <option value="-hired_at">Más recientes primero</option>
                    <option value="hired_at">Más antiguos primero</option>
                    <option value="first_name">Nombre (A-Z)</option>
                    <option value="-first_name">Nombre (Z-A)</option>
                    <option value="-terminated_at">
                      Últimos dados de baja
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 mb-2 text-xs">
                <button
                  type="button"
                  className="btn-ghost px-3 py-1"
                  onClick={clearFilters}
                >
                  Limpiar filtros
                </button>
                <button
                  type="button"
                  className="btn-primary px-3 py-1"
                  onClick={applyFilters}
                >
                  Aplicar filtros
                </button>
              </div>

              {/* Lista */}
              <div className="flex-1 overflow-auto space-y-2">
                {loading ? (
                  <SkeletonList />
                ) : items.length === 0 ? (
                  <div className="text-sm text-slate-500 px-2 py-4">
                    No se encontraron empleados.
                  </div>
                ) : (
                  items.map((emp) => (
                    <article
                      key={emp.id}
                      className="card flex items-center justify-between px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(emp.photo)}
                          alt={emp.first_name}
                          className="h-10 w-10 rounded-full object-cover bg-slate-100"
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {emp.first_name} {emp.last_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {emp.position} • {emp.employee_code}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            emp.status === "terminated"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {emp.status === "terminated"
                            ? "Dado de baja"
                            : "Vigente"}
                        </span>

                        {status === "active" && (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => handleTerminate(emp)}
                          >
                            Dar de baja
                          </button>
                        )}

                        <button
                          type="button"
                          className="btn-ghost text-rose-600 border-rose-200 hover:bg-rose-50"
                          onClick={() => handleDelete(emp)}
                        >
                          Eliminar
                        </button>

                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => openProfile(emp)}
                        >
                          Ver perfil
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>

              {/* Paginación */}
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Total: {count}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn-ghost px-3 py-1 text-xs"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Anterior
                  </button>
                  <span>
                    Página {page} de {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-ghost px-3 py-1 text-xs"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </section>

            {/* Columna derecha: perfil o formulario */}
            <section className="w-[360px] flex-shrink-0">
              {showForm ? (
                <EmployeeForm
                  employeeId={editingId}
                  onSaved={handleSaved}
                  onCancel={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                />
              ) : current ? (
                <EmployeeProfileCard
                  employee={current}
                  onClose={() => setCurrent(null)}
                />
              ) : (
                <div className="card h-full flex items-center justify-center text-sm text-slate-500">
                  Selecciona un empleado para ver su perfil.
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

// ---------- Mini dashboard ----------

function DashboardCard({
  label,
  subtitle,
  value,
  total,
  gradient,
  barColor,
  onClick,
}) {
  const percent =
    total && total > 0 ? Math.round((value / total) * 100) : value > 0 ? 100 : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="card relative overflow-hidden flex flex-col gap-2 py-3 px-4 text-left cursor-pointer transition-transform hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${gradient}`}
      />
      <div className="relative flex flex-col gap-1">
        <span className="text-[11px] uppercase text-slate-600 font-semibold tracking-wide">
          {label}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold text-slate-900">{value}</span>
          {total > 0 && (
            <span className="text-[11px] text-slate-500">
              {percent}% del total
            </span>
          )}
        </div>
        {subtitle && (
          <span className="text-[11px] text-slate-500">{subtitle}</span>
        )}
      </div>

      <div className="relative mt-2 h-2 w-full rounded-full bg-white/70 overflow-hidden">
        <div
          className={`h-full ${barColor} transition-all`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="relative mt-1 flex items-center justify-between text-[10px] text-slate-500">
        <span>Actualizado</span>
        <span className="inline-flex items-center gap-1">
          Descargar Excel
          <span className="inline-block h-3 w-3 border border-slate-400 border-t-transparent border-l-transparent rotate-45" />
        </span>
      </div>
    </button>
  );
}

// ---------- Skeleton de carga ----------

function SkeletonList() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="card animate-pulse flex items-center justify-between px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-200" />
            <div className="space-y-2">
              <div className="h-3 w-40 bg-slate-200 rounded" />
              <div className="h-2 w-32 bg-slate-200 rounded" />
            </div>
          </div>
          <div className="h-6 w-24 bg-slate-200 rounded-full" />
        </div>
      ))}
    </>
  );
}

// =================== Perfil de empleado ===================

function EmployeeProfileCard({ employee, onClose }) {
  const {
    first_name,
    last_name,
    position,
    employee_code,
    phone,
    curp,
    rfc,
    age,
    hired_at,
    status,
    terminated_at,
    termination_reason,
    photo,
  } = employee;

  const isTerminated = status === "terminated";

  const hiredLabel = formatDate(hired_at);
  const terminatedLabel = isTerminated
    ? formatDate(terminated_at, { withTime: true })
    : "-";

  return (
    <div className="card h-full flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <img
          src={resolveImageUrl(photo)}
          alt={first_name}
          className="h-12 w-12 rounded-full object-cover bg-slate-100 shadow-sm"
        />
        <div className="flex-1">
          <p className="font-semibold text-slate-900 text-sm">
            {first_name} {last_name}
          </p>
          <p className="text-xs text-slate-500">{position}</p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="text-[10px] uppercase tracking-wide text-slate-500">
            {employee_code}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
              isTerminated
                ? "bg-rose-100 text-rose-700"
                : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {isTerminated ? "Dado de baja" : "Vigente"}
          </span>
        </div>
      </div>

      {/* Datos */}
      <div className="grid grid-cols-2 gap-3 text-[11px]">
        <InfoField label="Teléfono" value={phone || "-"} />
        <InfoField label="CURP" value={curp || "-"} />
        <InfoField label="RFC" value={rfc || "-"} />
        <InfoField label="Edad" value={age != null ? age : "-"} />
        <InfoField label="Contratación" value={hiredLabel} />
        <InfoField
          label="Estado"
          value={isTerminated ? "Dado de baja" : "Vigente"}
        />
        <InfoField label="Fecha baja" value={terminatedLabel} />
        <InfoField
          className="col-span-2"
          label="Motivo baja"
          value={isTerminated && termination_reason ? termination_reason : "-"}
          multiline
        />
      </div>

      <div className="mt-auto pt-2 flex justify-end">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
}

function InfoField({ label, value, multiline = false, className = "" }) {
  return (
    <div className={className}>
      <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1 tracking-wide">
        {label}
      </div>
      <div
        className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] text-slate-800 ${
          multiline
            ? "min-h-[56px] whitespace-pre-line"
            : "min-h-[36px] flex items-center"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
