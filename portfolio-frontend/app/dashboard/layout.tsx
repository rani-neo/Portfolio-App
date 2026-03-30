import Sidebar from "./sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <aside>
          <Sidebar />
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
