import { resolveImageUrl } from "../lib/api";

export default function EmployeeProfile({ emp, onClose }) {
  if (!emp) return (
    <div className="card p-6 text-gray-500">Selecciona un empleado para ver su perfil.</div>
  );
  return (
    <div className="card p-4 space-y-4">
      <div className="flex items-center gap-4">
        <img src={resolveImageUrl(emp.photo)} className="w-20 h-20 rounded-2xl object-cover" />
        <div>
          <div className="text-xl font-bold">{emp.first_name} {emp.last_name}</div>
          <div className="text-gray-600">{emp.position}</div>
          <div className="text-xs badge bg-gray-100 mt-1">{emp.employee_code || "—"}</div>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <Info k="Teléfono" v={emp.phone}/>
        <Info k="CURP" v={emp.curp}/>
        <Info k="RFC" v={emp.rfc}/>
        <Info k="Edad" v={emp.age}/>
        <Info k="Contratación" v={emp.hired_at}/>
        <Info k="Estado" v={emp.status === "active" ? "Vigente" : "Baja"}/>
        <Info k="Fecha baja" v={emp.terminated_at || "—"}/>
        <div className="md:col-span-2"><Info k="Motivo baja" v={emp.termination_reason || "—"}/></div>
      </div>
      <div className="flex justify-end"><button className="btn-ghost" onClick={onClose}>Cerrar</button></div>
    </div>
  );
}
function Info({k,v}) {
  return <div className="p-3 rounded-xl border">
    <div className="text-xs uppercase text-gray-500">{k}</div>
    <div className="font-medium break-words">{v}</div>
  </div>;
}
