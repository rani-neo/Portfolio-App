"use client";

import { useState } from "react";
import { useRecords } from "@/lib/use-records";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Skill = {
  id: string;
  name: string;
  category: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
};

const LEVELS: Skill["level"][] = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];


export default function DashboardSkillsPage() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState<Skill["level"]>("BEGINNER");
  const { items: skills, busy: loading, error, mutate } = useRecords<Skill>("skills");

  const [editingId, setEditingId] = useState<string>();

  function editRecord(s: Skill) {
    setEditingId(s.id);
    setName(s.name); setCategory(s.category); setLevel(s.level);
    document.getElementById("skills-form")?.scrollIntoView({ block: "nearest" });
  }

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !category.trim()) {
      toast.error("Enter a name and category");
      return;
    }
    if (skills.some(skill => skill.id !== editingId && skill.name.trim().toLowerCase() === trimmedName.toLowerCase())) {
      toast.error("Skill already added");
      return;
    }
    if (!await mutate(editingId ? "PATCH" : "POST", { name: trimmedName, category: category.trim(), level }, editingId)) return;
    setEditingId(undefined);
    setName("");
    setCategory("");
    setLevel("BEGINNER");
    toast.success("Skill saved");
  }

  async function handleDelete(id: string) {
    if (await mutate("DELETE", undefined, id)) toast.success("Skill removed");
  }

  return (
    <div className="space-y-6">
      {error && <p role="alert">{error}</p>}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Skills</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add the skills and tools you want to display on your portfolio.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>{editingId ? "Edit skill" : "Add Skill"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="skills-form" onSubmit={handleAdd} className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="skill">Skill</Label>
              <Input
                id="skill"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., React"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Frontend"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">Proficiency</Label>
              <select
                id="level"
                className="h-10 w-full rounded-md border bg-white px-3 text-sm"
                value={level}
                onChange={(e) => setLevel(e.target.value as Skill["level"])}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <Button type="submit" disabled={loading || !!error}>{editingId ? "Save changes" : (loading ? "Saving..." : "Save")}</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(undefined);
                  setName("");
                  setCategory("");
                  setLevel("BEGINNER");
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Your Skills</CardTitle>
        </CardHeader>
        <CardContent>
          {skills.length === 0 ? (
            <p className="text-sm text-slate-600">No skills yet. Add your first skill above.</p>
          ) : (
            <div className="space-y-3">
              {skills.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl border bg-white p-4">
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-sm text-slate-600">
                      {s.category} • {s.level}
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button type="button" variant="outline" disabled={loading || !!error} onClick={() => editRecord(s)}>Edit</Button>
                    <Button
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      disabled={loading || !!error} onClick={() => handleDelete(s.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}