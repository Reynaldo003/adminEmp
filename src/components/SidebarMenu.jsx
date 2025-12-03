export default function SidebarMenu({ currentTab, setTab }) {
  const Item = ({value, label}) => (
    <button
      onClick={()=>setTab(value)}
      className={`w-full text-left rounded-xl px-4 py-2 mb-2 transition ${
        currentTab===value ? "bg-white text-brand-900" : "hover:bg-white/10"
      }`}
    >{label}</button>
  );
  return (
    <nav className="py-2">
      <Item value="active" label="Empleados vigentes" />
      <Item value="terminated" label="Empleados dados de baja" />
    </nav>
  );
}
