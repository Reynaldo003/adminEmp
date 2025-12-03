// src/components/EmployeeCard.jsx
import React from "react";
import { resolveImageUrl } from "../lib/api";

export default function EmployeeCard({
  employee,
  onViewProfile,
  onTerminate,
  onDelete,
}) {
  const {
    first_name,
    last_name,
    position,
    employee_code,
    status,
    photo,
  } = employee;

  const isTerminated = status === "terminated";

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-white shadow-sm px-4 py-3 border border-slate-200">
      {/* Izquierda: avatar + info básica */}
      <div className="flex items-center gap-4 min-w-0">
        <div className="h-12 w-12 flex-shrink-0 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
          <img
            src={resolveImageUrl(photo)}
            alt={`${first_name} ${last_name}`}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          {!photo && (
            <span className="text-sm font-semibold text-slate-500">
              {first_name?.[0]?.toUpperCase() ?? "?"}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="font-semibold text-slate-900 truncate">
            {first_name} {last_name}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {position || "Sin puesto"} • {employee_code}
          </p>
        </div>
      </div>

      {/* Centro: chip de estado */}
      <div className="hidden md:flex">
        {isTerminated ? (
          <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 border border-rose-100">
            Dado de baja
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-100">
            Vigente
          </span>
        )}
      </div>

      {/* Derecha: acciones */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {!isTerminated && (
          <button
            type="button"
            onClick={() => onTerminate?.(employee)}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100 transition"
          >
            Dar de baja
          </button>
        )}

        <button
          type="button"
          onClick={() => onViewProfile?.(employee)}
          className="px-4 py-1.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition"
        >
          Ver perfil
        </button>

        <button
          type="button"
          onClick={() => onDelete?.(employee)}
          className="px-3 py-1.5 rounded-xl text-xs font-medium bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}
