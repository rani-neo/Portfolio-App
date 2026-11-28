"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useRecords } from "@/lib/use-records";

type Company = {
  id: string;
  name: string;
  industry: string;
  website: string;
  roleTitle: string;
  startDate: string;
  endDate: string;
};

export default function CompaniesPage() {
  const { items, busy, error, mutate } = useRecords<Company>("companies");
  const [form, setForm] = useState<Omit<Company, "id">>({
    name: "",
    industry: "",
    website: "",
    roleTitle: "",
    startDate: "",
    endDate: "",
  });


  const normalizedName = useMemo(() => form.name.trim().toLowerCase(), [form.name]);

  const [editingId, setEditingId] = useState<string>();

  function editRecord(c: Company) {
    setEditingId(c.id);
    setForm({ name: c.name, industry: c.industry ?? "", website: c.website ?? "", roleTitle: c.roleTitle ?? "", startDate: c.startDate?.slice(0, 10) ?? "", endDate: c.endDate?.slice(0, 10) ?? "" });
    document.getElementById("companies-form")?.scrollIntoView({ block: "nearest" });
  }

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.industry.trim() || !form.roleTitle.trim()) {
      toast.error("Enter the complete details");
      return;
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      toast.error("End date cannot be earlier than start date");
      return;
    }

    // Duplicate prevention: same company + overlapping dates
    const overlap = items.some((c) => {
      if (c.id === editingId || c.name.trim().toLowerCase() !== normalizedName) return false;
      const aStart = c.startDate?.slice(0, 10) || "0000-01-01";
      const aEnd = c.endDate?.slice(0, 10) || "9999-12-31";
      const bStart = form.startDate || "0000-01-01";
      const bEnd = form.endDate || "9999-12-31";
      return !(bEnd < aStart || bStart > aEnd);
    });

    if (overlap) {
      toast.error("Similar company entry exists. Link to existing company instead.");
      return;
    }

    if (!await mutate(editingId ? "PATCH" : "POST", form, editingId)) return;
    setEditingId(undefined);
    toast.success("Company saved");

    setForm({
      name: "",
      industry: "",
      website: "",
      roleTitle: "",
      startDate: "",
      endDate: "",
    });
  };

  const onDelete = async (id: string) => {
    if (!await mutate("DELETE", undefined, id)) return;
    toast.success("Company removed");
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert">{error}</p>}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Companies</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add companies you worked with (includes date validation and duplicate checks).
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>{editingId ? "Edit company" : "Add Company"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="companies-form" onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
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
              <Input value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} />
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
              <Button disabled={busy || !!error} type="submit">{editingId ? "Save changes" : "Save"}</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => { setEditingId(undefined); setForm({ name: "", industry: "", website: "", roleTitle: "", startDate: "", endDate: "" }); }}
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
                      <div className="text-sm text-slate-600">{c.industry} • {c.roleTitle}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {c.startDate?.slice(0, 10) || "—"} → {c.endDate?.slice(0, 10) || "—"} {c.website ? `• ${c.website}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button type="button" variant="outline" disabled={busy || !!error} onClick={() => editRecord(c)}>Edit</Button>
                      <Button
                        variant="outline"
                        className="border-red-200 text-red-600 hover:bg-red-50"
                        disabled={busy || !!error} onClick={() => onDelete(c.id)}
                      >
                        Delete
                      </Button>
                    </div>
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
