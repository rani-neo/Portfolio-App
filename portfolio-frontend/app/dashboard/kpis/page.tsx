"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useRecords } from "@/lib/use-records";

type KPI = {
  id: string;
  name: string;
  projectId: string;
  project: { title: string };
  targetValue: number;
  baselineValue: number | null;
  currentValue: number | null;
  unit: string;
  measurementDate: string;
  status: string;
  evidenceUrl: string | null;
};

export default function KPIsPage() {
  const { items, busy, error, mutate } = useRecords<KPI>("kpis");
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [baseline, setBaseline] = useState("");
  const [unit, setUnit] = useState("PERCENT");
  const projects = useRecords<{ id: string; title: string }>("projects");
  const [projectId, setProjectId] = useState("");
  const [current, setCurrent] = useState("");
  const [status, setStatus] = useState("IN_PROGRESS");
  const [measurementDate, setMeasurementDate] = useState("");
  const [evidenceLink, setEvidenceLink] = useState("");


  const [editingId, setEditingId] = useState<string>();

  function editRecord(k: KPI) {
    setEditingId(k.id);
    setName(k.name); setProjectId(k.projectId); setTarget(String(k.targetValue)); setBaseline(k.baselineValue?.toString() ?? "");
    setCurrent(k.currentValue?.toString() ?? ""); setUnit(k.unit); setStatus(k.status);
    setMeasurementDate(k.measurementDate?.slice(0, 10) ?? ""); setEvidenceLink(k.evidenceUrl ?? "");
    document.getElementById("kpis-form")?.scrollIntoView({ block: "nearest" });
  }

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || target === "") {
      toast.error("Enter the complete details");
      return;
    }
    const t = Number(target);
    const b = baseline === "" ? null : Number(baseline);
    if (Number.isNaN(t) || (b !== null && Number.isNaN(b))) {
      toast.error("Target and Baseline must be numbers.");
      return;
    }

    if (!await mutate(editingId ? "PATCH" : "POST", { name, projectId, targetValue: t, baselineValue: b,
      currentValue: current === "" ? null : Number(current), unit, status, measurementDate, evidenceUrl: evidenceLink }, editingId)) return;
    setEditingId(undefined);
    toast.success("KPI added");
    setName(""); setTarget(""); setBaseline(""); setUnit("PERCENT"); setCurrent(""); setStatus("IN_PROGRESS"); setMeasurementDate(""); setEvidenceLink("");
  };

  const onDelete = async (id: string) => {
    if (!await mutate("DELETE", undefined, id)) return;
    toast.success("KPI removed");
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert">{error}</p>}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">KPIs</h1>
        <p className="mt-1 text-sm text-slate-600">
          Define KPIs for projects. Status is computed automatically.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>{editingId ? "Edit KPI" : "Add KPI"}</CardTitle></CardHeader>
        <CardContent>
          <form id="kpis-form" onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="project">Project</Label>
              <select id="project" className="w-full rounded-md border p-2" value={projectId} required onChange={e => setProjectId(e.target.value)}>
                <option value="">Select a project</option>
                {projects.items.map(project => <option value={project.id} key={project.id}>{project.title}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="current">Current value</Label>
              <Input id="current" type="number" step="any" value={current} onChange={e => setCurrent(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kpi-status">Status</Label>
              <select id="kpi-status" className="w-full rounded-md border p-2" value={status} onChange={e => setStatus(e.target.value)}>
                <option value="IN_PROGRESS">In progress</option><option value="ACHIEVED">Achieved</option><option value="NOT_ACHIEVED">Not achieved</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>KPI Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Reduced load time" />
            </div>

            <div className="space-y-2">
              <Label>Target Value *</Label>
              <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="e.g., 30" />
            </div>

            <div className="space-y-2">
              <Label>Baseline Value *</Label>
              <Input value={baseline} onChange={(e) => setBaseline(e.target.value)} placeholder="e.g., 15" />
            </div>

            <div className="space-y-2">
              <Label>Unit</Label>
              <select className="w-full rounded-md border p-2" value={unit} onChange={e => setUnit(e.target.value)}>
                <option value="PERCENT">Percent</option><option value="DAYS">Days</option><option value="CURRENCY">Currency</option><option value="COUNT">Count</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Measurement Date</Label>
              <Input type="date" value={measurementDate} onChange={(e) => setMeasurementDate(e.target.value)} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Evidence Link</Label>
              <Input value={evidenceLink} onChange={(e) => setEvidenceLink(e.target.value)} placeholder="https://..." />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button disabled={busy || !!error} type="submit">{editingId ? "Save changes" : "Save"}</Button>
              <Button type="button" variant="outline" onClick={() => { setEditingId(undefined); setName(""); setTarget(""); setBaseline(""); setUnit("PERCENT"); setCurrent(""); setStatus("IN_PROGRESS"); setMeasurementDate(""); setEvidenceLink(""); }}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>Your KPIs</CardTitle></CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-600">No KPIs yet.</p>
          ) : (
            <div className="space-y-3">
              {items.map((k) => (
                <div key={k.id} className="rounded-xl border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{k.name} ? {k.project.title}</div>
                      <div className="text-sm text-slate-600">
                        Target: {k.targetValue}{k.unit} • Baseline: {k.baselineValue}{k.unit}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        Status: {k.status.toLowerCase().replaceAll("_", " ")} {k.measurementDate ? `• ${k.measurementDate?.slice(0, 10)}` : ""} {k.evidenceUrl ? `• Evidence: ${k.evidenceUrl}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button type="button" variant="outline" disabled={busy || !!error} onClick={() => editRecord(k)}>Edit</Button>
                      <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" disabled={busy || !!error} onClick={() => onDelete(k.id)}>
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
