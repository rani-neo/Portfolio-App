"use client";

import { useEffect, useMemo, useState } from "react";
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
  userId?: string;
};

const LEVELS: Skill["level"][] = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];

const API_BASE = "http://192.168.1.108:4000";;

export default function DashboardSkillsPage() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState<Skill["level"]>("BEGINNER");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(false);

  const normalizedName = useMemo(() => name.trim().toLowerCase(), [name]);

  // TEMP: replace this with real logged-in user id later
  const userId = "cminr71bd0000kk025263synj";


  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/skills`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || "Failed to load skills");
        }

        setSkills(data);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to load skills");
      }
    };

    fetchSkills();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !category.trim()) {
      toast.error("Enter the complete details");
      return;
    }

    const exists = skills.some((s) => s.name.trim().toLowerCase() === normalizedName);
    if (exists) {
      toast.error("Skill already added");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: name.trim(),
        category: category.trim(),
        level,
        userId,
      };

      const res = await fetch(`${API_BASE}/api/skills`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to save skill");
      }

      setSkills((prev) => [data, ...prev]);
      toast.success("Skill saved to database");

      setName("");
      setCategory("");
      setLevel("BEGINNER");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save skill");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/skills/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete skill");
      }

      setSkills((prev) => prev.filter((s) => s.id !== id));
      toast.success("Skill removed");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to delete skill");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Skills</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add the skills and tools you want to display on your portfolio.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Add Skill</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 md:grid-cols-3">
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
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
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

                  <Button
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(s.id)}
                  >
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}