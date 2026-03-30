"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const KEY = "portfoliapp_kpis";

type KPI = {
  id: string;
  name: string;
  target: number;
  baseline: number;
  unit: string;
  measurementDate: string;
  status: "Achieved" | "In progress" | "Not achieved";
  evidenceLink: string;
};

function computeStatus(target: number, baseline: number): KPI["status"] {
  if (baseline >= target) return "Achieved";
  if (baseline > 0) return "In progress";
  return "Not achieved";
}

export default function KPIsPage() {
  const [items, setItems] = useState<KPI[]>([]);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [baseline, setBaseline] = useState("");
  const [unit, setUnit] = useState("%");
  const [measurementDate, setMeasurementDate] = useState("");
  const [evidenceLink, setEvidenceLink] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  const save = (next: KPI[]) => {
    setItems(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || target === "" || baseline === "") {
      toast.error("Enter the complete details");
      return;
    }
    const t = Number(target);
    const b = Number(baseline);
    if (Number.isNaN(t) || Number.isNaN(b)) {
      toast.error("Target and Baseline must be numbers.");
      return;
    }

    const status = computeStatus(t, b);
    const next: KPI[] = [
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        target: t,
        baseline: b,
        unit: unit.trim() || "%",
        measurementDate,
        evidenceLink: evidenceLink.trim(),
        status,
      },
      ...items,
    ];
    save(next);
    toast.success("KPI added");
    setName(""); setTarget(""); setBaseline(""); setUnit("%"); setMeasurementDate(""); setEvidenceLink("");
  };

  const onDelete = (id: string) => {
    save(items.filter((x) => x.id !== id));
    toast.success("KPI removed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">KPIs</h1>
        <p className="mt-1 text-sm text-slate-600">
          Define KPIs for projects. Status is computed automatically.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>Add KPI</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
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
              <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="% / days / $" />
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
              <Button type="submit">Save</Button>
              <Button type="button" variant="outline" onClick={() => { setName(""); setTarget(""); setBaseline(""); setUnit("%"); setMeasurementDate(""); setEvidenceLink(""); }}>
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
                      <div className="font-medium">{k.name}</div>
                      <div className="text-sm text-slate-600">
                        Target: {k.target}{k.unit} • Baseline: {k.baseline}{k.unit}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        Status: {k.status} {k.measurementDate ? `• ${k.measurementDate}` : ""} {k.evidenceLink ? `• Evidence: ${k.evidenceLink}` : ""}
                      </div>
                    </div>
                    <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => onDelete(k.id)}>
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
