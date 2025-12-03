import { useState } from "react";
import Modal from "./Modal";
import { terminateEmployee } from "../lib/api";

export default function TerminateModal({ employee, open, onClose, onDone }) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function confirm() {
    if (!reason.trim()) return alert("Escribe el motivo de la baja.");
    setLoading(true);
    try {
      await terminateEmployee(employee.id, reason.trim());
      onDone?.();
    } finally { setLoading(false); }
  }

  return (
    <Modal open={open} title={`Dar de baja a ${employee?.first_name || ""}`} onClose={onClose}>
      <textarea className="textarea h-32" placeholder="Motivo…" value={reason} onChange={(e)=>setReason(e.target.value)} />
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn-primary" onClick={confirm} disabled={loading}>{loading?"Confirmando…":"Confirmar baja"}</button>
      </div>
    </Modal>
  );
}
