"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clientApi } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Project = {
  id: string; title: string; techStack: string | null; roleInProject?: string | null;
  outcomeSummary?: string | null; problem?: string | null; approach?: string | null;
  teamSize?: number | null; artifactsText?: string | null; isHighlighted: boolean;
};

export default function ProjectEditor({ project }: { project: Project }) {
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const router = useRouter();
  const path = `/api/bff/projects/${project.id}`;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const teamSize = data.get("teamSize");
    setBusy(true);
    try {
      await clientApi(path, "PATCH", {
        title: data.get("title"), techStack: data.get("techStack"),
        roleInProject: data.get("roleInProject"), outcomeSummary: data.get("outcomeSummary"),
        problem: data.get("problem"), approach: data.get("approach"),
        artifactsText: data.get("artifactsText"),
        teamSize: teamSize ? Number(teamSize) : null, isHighlighted: data.has("isHighlighted"),
      });
      toast.success("Project updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update project");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await clientApi(path, "DELETE");
      router.replace("/dashboard/projects");
      router.refresh();
      toast.success("Project deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete project");
      setBusy(false);
    }
  }

  return <details className="rounded-xl border p-5">
    <summary className="cursor-pointer font-medium">Edit project</summary>
    <form onSubmit={save} className="mt-4 grid gap-3">
      <Label htmlFor="title">Title</Label><Input id="title" name="title" defaultValue={project.title} required />
      <Label htmlFor="techStack">Tech stack</Label><Input id="techStack" name="techStack" defaultValue={project.techStack ?? ""} required />
      <Label htmlFor="roleInProject">Role</Label><Input id="roleInProject" name="roleInProject" defaultValue={project.roleInProject ?? ""} />
      <Label htmlFor="teamSize">Team size</Label><Input id="teamSize" name="teamSize" type="number" min={1} defaultValue={project.teamSize ?? ""} />
      {([["problem", "Problem"], ["approach", "Approach"], ["outcomeSummary", "Outcome"], ["artifactsText", "Project links (one URL per line)"]] as const).map(([key, label]) => (
        <div className="grid gap-2" key={key}><Label htmlFor={key}>{label}</Label>
          <textarea className="min-h-20 rounded-md border p-3" id={key} name={key} defaultValue={project[key] ?? ""} />
        </div>
      ))}
      <label className="flex items-center gap-2"><input type="checkbox" name="isHighlighted" defaultChecked={project.isHighlighted} /> Highlight on public page</label>
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy}>Save changes</Button>
        {!confirmDelete && <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmDelete(true)}>Delete project</Button>}
      </div>
      {confirmDelete && <div className="space-y-2">
        <p>Delete this project and its KPIs?</p>
        <div className="flex gap-2">
          <Button type="button" variant="destructive" disabled={busy} onClick={remove}>Confirm delete</Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</Button>
        </div>
      </div>}
    </form>
  </details>;
}
