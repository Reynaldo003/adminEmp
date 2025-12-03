import { useEffect } from "react";
export default function Toast({ type="success", message, onClose }) {
  useEffect(()=>{ const id=setTimeout(onClose, 2200); return ()=>clearTimeout(id); },[onClose]);
  return (
    <div className={`fixed bottom-4 right-4 rounded-xl px-4 py-2 text-white shadow-soft
      ${type==="error" ? "bg-red-500" : "bg-emerald-500"}`}>
      {message}
    </div>
  );
}
