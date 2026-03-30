"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const API_BASE = "http://192.168.1.108:4000";
const OWNER_ID = "cminr71bd0000kk025263synj";

export default function NewProjectPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [techStack, setTechStack] = useState("");
  const [roleInProject, setRoleInProject] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [outcomeSummary, setOutcomeSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !techStack.trim()) {
      toast.error("Title and tech stack are required");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        title: title.trim(),
        techStack: techStack.trim(),
        roleInProject: roleInProject.trim() || null,
        teamSize: teamSize ? Number(teamSize) : null,
        outcomeSummary: outcomeSummary.trim() || null,
        ownerId: OWNER_ID,
      };

      console.log("Submitting project payload:", payload);

      const res = await fetch(`${API_BASE}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      console.log("Project save status:", res.status);
      console.log("Project save response:", data);

      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Failed to save project");
      }

      toast.success("Project saved successfully");
      router.push("/dashboard/projects");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">New Project</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add a project to your portfolio.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Project title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Portfolio App"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="techStack">Tech stack</Label>
              <Input
                id="techStack"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="e.g. Next.js, TypeScript, Node.js"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleInProject">Role in project</Label>
              <Input
                id="roleInProject"
                value={roleInProject}
                onChange={(e) => setRoleInProject(e.target.value)}
                placeholder="e.g. Full Stack Developer"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamSize">Team size</Label>
              <Input
                id="teamSize"
                type="number"
                min="1"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                placeholder="e.g. 1"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="outcomeSummary">Outcome summary</Label>
              <textarea
                id="outcomeSummary"
                value={outcomeSummary}
                onChange={(e) => setOutcomeSummary(e.target.value)}
                placeholder="Summarise the result or impact"
                className="min-h-[110px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>

            <div className="md:col-span-2 flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Project"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/projects")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}