"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const KEY = "portfoliapp_companies";

type Company = {
  id: string;
  name: string;
  industry: string;
  website: string;
  role: string;
  startDate: string;
  endDate: string;
};

export default function CompaniesPage() {
  const [items, setItems] = useState<Company[]>([]);
  const [form, setForm] = useState<Omit<Company, "id">>({
    name: "",
    industry: "",
    website: "",
    role: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  const save = (next: Company[]) => {
    setItems(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const normalizedName = useMemo(() => form.name.trim().toLowerCase(), [form.name]);

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.industry.trim() || !form.role.trim()) {
      toast.error("Enter the complete details");
      return;
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      toast.error("End date cannot be earlier than start date");
      return;
    }

    // Duplicate prevention: same company + overlapping dates
    const overlap = items.some((c) => {
      if (c.name.trim().toLowerCase() !== normalizedName) return false;
      const aStart = c.startDate || "0000-01-01";
      const aEnd = c.endDate || "9999-12-31";
      const bStart = form.startDate || "0000-01-01";
      const bEnd = form.endDate || "9999-12-31";
      return !(bEnd < aStart || bStart > aEnd);
    });

    if (overlap) {
      toast.error("Similar company entry exists. Link to existing company instead.");
      return;
    }

    const next: Company[] = [
      { id: crypto.randomUUID(), ...form },
      ...items,
    ];
    save(next);
    toast.success("Company saved");

    setForm({
      name: "",
      industry: "",
      website: "",
      role: "",
      startDate: "",
      endDate: "",
    });
  };

  const onDelete = (id: string) => {
    const next = items.filter((x) => x.id !== id);
    save(next);
    toast.success("Company removed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Companies</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add companies you worked with (includes date validation and duplicate checks).
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Add Company</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Company Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Industry *</Label>
              <Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Website</Label>
              <Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Your Role *</Label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button type="submit">Save</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm({ name: "", industry: "", website: "", role: "", startDate: "", endDate: "" })}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Your Companies</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-600">No companies yet.</p>
          ) : (
            <div className="space-y-3">
              {items.map((c) => (
                <div key={c.id} className="rounded-xl border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-sm text-slate-600">{c.industry} • {c.role}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {c.startDate || "—"} → {c.endDate || "—"} {c.website ? `• ${c.website}` : ""}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => onDelete(c.id)}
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
