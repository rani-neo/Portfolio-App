"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const KEY = "portfoliapp_certs";

type Cert = {
  id: string;
  name: string;
  issuer: string;
  credentialId: string;
  issueDate: string;
  expiryDate: string;
  verificationUrl: string;
  evidenceFileName?: string;
};

export default function CertificationsPage() {
  const [items, setItems] = useState<Cert[]>([]);
  const [form, setForm] = useState<Omit<Cert, "id">>({
    name: "",
    issuer: "",
    credentialId: "",
    issueDate: "",
    expiryDate: "",
    verificationUrl: "",
    evidenceFileName: "",
  });

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  const save = (next: Cert[]) => {
    setItems(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const onEvidence = (file: File | null) => {
    if (!file) return;
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      toast.error("Evidence must be PDF/JPG/PNG.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Evidence must be <= 10MB.");
      return;
    }
    setForm((f) => ({ ...f, evidenceFileName: file.name }));
  };

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.issuer.trim()) {
      toast.error("Enter the complete details");
      return;
    }
    const next = [{ id: crypto.randomUUID(), ...form }, ...items];
    save(next);
    toast.success("Certification saved");
    setForm({
      name: "",
      issuer: "",
      credentialId: "",
      issueDate: "",
      expiryDate: "",
      verificationUrl: "",
      evidenceFileName: "",
    });
  };

  const onDelete = (id: string) => {
    save(items.filter((x) => x.id !== id));
    toast.success("Certification removed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Certifications</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add certifications with issuer, credential ID, dates, verification URL, and evidence upload.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>Add Certification</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Certification Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Issuer *</Label>
              <Input value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Credential ID</Label>
              <Input value={form.credentialId} onChange={(e) => setForm({ ...form, credentialId: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Verification URL</Label>
              <Input value={form.verificationUrl} onChange={(e) => setForm({ ...form, verificationUrl: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Issue Date</Label>
              <Input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Expiry Date (optional)</Label>
              <Input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Evidence Upload (PDF/JPG/PNG ≤ 10MB)</Label>
              <Input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => onEvidence(e.target.files?.[0] ?? null)} />
              {form.evidenceFileName ? <p className="text-xs text-slate-600">Selected: {form.evidenceFileName}</p> : null}
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button type="submit">Save</Button>
              <Button type="button" variant="outline" onClick={() => setForm({ name: "", issuer: "", credentialId: "", issueDate: "", expiryDate: "", verificationUrl: "", evidenceFileName: "" })}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>Your Certifications</CardTitle></CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-600">No certifications yet.</p>
          ) : (
            <div className="space-y-3">
              {items.map((c) => (
                <div key={c.id} className="rounded-xl border bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-sm text-slate-600">{c.issuer}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {c.issueDate || "—"} {c.expiryDate ? `→ ${c.expiryDate}` : ""} {c.credentialId ? `• ${c.credentialId}` : ""} {c.evidenceFileName ? `• Evidence: ${c.evidenceFileName}` : ""}
                      </div>
                    </div>
                    <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => onDelete(c.id)}>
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
