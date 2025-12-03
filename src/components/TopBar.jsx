export default function TopBar({ title, actions }) {
  return (
    <>
      <h1 className="text-xl font-semibold text-brand-900">{title}</h1>
      <div className="flex items-center gap-2">{actions}</div>
    </>
  );
}
