export default function DashboardSkillsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Skills
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add the skills and tools you want to display on your portfolio.
        </p>
      </div>

      <div className="rounded-2xl border bg-slate-50 p-4 text-sm text-slate-600">
        <p>
          For now this is a placeholder page. Later you can:
        </p>
        <ul className="mt-2 list-disc pl-5 space-y-1">
          <li>Add a form to create skills (name + level + category).</li>
          <li>Show a list of existing skills with delete/edit actions.</li>
          <li>Connect this page to your backend <code>/skills</code> API.</li>
        </ul>
      </div>
    </div>
  );
}
