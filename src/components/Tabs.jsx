export default function Tabs({ current, onChange }) {
  const tabs = [
    {label:"Vigentes", value:"active"},
    {label:"Dados de baja", value:"terminated"},
  ];
  return (
    <div className="inline-flex bg-white rounded-xl border p-1">
      {tabs.map(t => (
        <button key={t.value}
          onClick={()=>onChange(t.value)}
          className={`px-4 py-2 rounded-lg ${current===t.value ? "bg-brand-500 text-white" : "hover:bg-gray-100"}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
