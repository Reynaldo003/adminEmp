import { useEffect, useState } from "react";
import { listEmployees, exportEmployees } from "../lib/api";
import EmployeeCard from "./EmployeeCard";

export default function EmployeeList({ status, onOpenProfile, onAskTerminate, refreshKey }) {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await listEmployees({ status, search, page });
      setItems(data.results);
      setCount(data.count);
    } finally { setLoading(false); }
  }
  useEffect(()=>{ load(); /* eslint-disable-next-line */ }, [status, page, refreshKey]);

  const submitSearch = (e) => { e.preventDefault(); setPage(1); load(); };

  return (
    <div className="space-y-3">
      <form onSubmit={submitSearch} className="flex gap-2">
        <input className="input" placeholder="Buscar nombre, CURP, RFC, cargo, código…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <button className="btn-ghost">Buscar</button>
        <button type="button" className="btn-primary" onClick={()=>exportEmployees(status)}>Exportar Excel</button>
      </form>

      {loading ? (
        <div className="card p-6 text-gray-500">Cargando…</div>
      ) : (
        <div className="grid gap-3">
          {items.map(emp => (
            <EmployeeCard key={emp.id} emp={emp} onOpen={onOpenProfile} onTerminate={onAskTerminate}/>
          ))}
          {items.length===0 && <div className="card p-6 text-gray-500">Sin resultados.</div>}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">Total: {count}</span>
        <div className="flex gap-2">
          <button className="btn-ghost" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Anterior</button>
          <button className="btn-ghost" onClick={()=>setPage(p=>p+1)}>Siguiente</button>
        </div>
      </div>
    </div>
  );
}
