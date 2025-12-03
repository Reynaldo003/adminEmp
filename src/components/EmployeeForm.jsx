// src/components/EmployeeForm.jsx
import { useEffect, useState } from "react";
import { createEmployee, getEmployee, updateEmployee } from "../lib/api";

function getErrorText(errors, field) {
  if (!errors || !errors[field]) return null;
  const val = errors[field];
  if (Array.isArray(val)) return val.join(" ");
  if (typeof val === "string") return val;
  return JSON.stringify(val);
}

export default function EmployeeForm({ employeeId = null, onSaved, onCancel }) {
  const [f, setF] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    curp: "",
    rfc: "",
    age: "",
    position: "",
    photo: null,
  });

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");

  useEffect(() => {
    if (!employeeId) {
      setErrors({});
      setGeneralError("");
      return;
    }

    (async () => {
      try {
        const emp = await getEmployee(employeeId);
        if (!emp) return;
        setF({
          first_name: emp.first_name || "",
          last_name: emp.last_name || "",
          phone: emp.phone || "",
          curp: emp.curp || "",
          rfc: emp.rfc || "",
          age: emp.age ?? "",
          position: emp.position || "",
          photo: null,
        });
        setErrors({});
        setGeneralError("");
      } catch (e) {
        console.error("Error loading employee", e);
        setGeneralError("No se pudo cargar la información del empleado.");
      }
    })();
  }, [employeeId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setF((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setGeneralError("");

    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => {
        if (v !== null && v !== "") {
          fd.append(k, v);
        }
      });

      const data = employeeId
        ? await updateEmployee(employeeId, fd)
        : await createEmployee(fd);

      onSaved?.(data);
    } catch (error) {
      console.error("Error al guardar empleado:", error);
      if (error.status === 400 && error.data && typeof error.data === "object") {
        setErrors(error.data);
        setGeneralError("Revisa los campos marcados.");
      } else {
        setGeneralError("Ocurrió un error inesperado al guardar el empleado.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-4 grid gap-3">
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <input
            className="input"
            name="first_name"
            placeholder="Nombre"
            value={f.first_name}
            onChange={handleChange}
            required
          />
          {getErrorText(errors, "first_name") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "first_name")}
            </p>
          )}
        </div>

        <div>
          <input
            className="input"
            name="last_name"
            placeholder="Apellidos"
            value={f.last_name}
            onChange={handleChange}
            required
          />
          {getErrorText(errors, "last_name") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "last_name")}
            </p>
          )}
        </div>

        <div>
          <input
            className="input"
            name="phone"
            placeholder="Teléfono"
            value={f.phone}
            onChange={handleChange}
          />
          {getErrorText(errors, "phone") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "phone")}
            </p>
          )}
        </div>

        <div>
          <input
            className="input"
            name="curp"
            placeholder="CURP"
            value={f.curp}
            onChange={handleChange}
            required
          />
          {getErrorText(errors, "curp") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "curp")}
            </p>
          )}
        </div>

        <div>
          <input
            className="input"
            name="rfc"
            placeholder="RFC"
            value={f.rfc}
            onChange={handleChange}
            required
          />
          {getErrorText(errors, "rfc") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "rfc")}
            </p>
          )}
        </div>

        <div>
          <input
            type="number"
            className="input"
            name="age"
            placeholder="Edad"
            value={f.age}
            onChange={handleChange}
            required
          />
          {getErrorText(errors, "age") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "age")}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <input
            className="input"
            name="position"
            placeholder="Cargo"
            value={f.position}
            onChange={handleChange}
            required
          />
          {getErrorText(errors, "position") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "position")}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <input
            className="input"
            type="file"
            name="photo"
            accept="image/*"
            onChange={handleChange}
          />
          {getErrorText(errors, "photo") && (
            <p className="mt-1 text-xs text-red-500">
              {getErrorText(errors, "photo")}
            </p>
          )}
        </div>
      </div>

      {generalError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {generalError}
        </div>
      )}

      {getErrorText(errors, "non_field_errors") && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {getErrorText(errors, "non_field_errors")}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button className="btn-primary" disabled={saving}>
          {saving
            ? "Guardando…"
            : employeeId
            ? "Guardar cambios"
            : "Crear empleado"}
        </button>
      </div>
    </form>
  );
}
