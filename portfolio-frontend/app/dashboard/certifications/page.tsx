"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useRecords } from "@/lib/use-records";

type Cert = {
  id: string;
  name: string;
  issuer: string;
  credentialId: string;
  issueDate: string;
  expiryDate: string;
  verificationUrl: string;
  evidenceUrl?: string;
};

export default function CertificationsPage() {
  const { items, busy, error, mutate } = useRecords<Cert>("certifications");
  const [form, setForm] = useState<Omit<Cert, "id">>({
    name: "",
    issuer: "",
    credentialId: "",
    issueDate: "",
    expiryDate: "",
    verificationUrl: "",
    evidenceUrl: "",
  });



  const [editingId, setEditingId] = useState<string>();

  function editRecord(c: Cert) {
    setEditingId(c.id);
    setForm({ name: c.name, issuer: c.issuer, credentialId: c.credentialId ?? "", issueDate: c.issueDate.slice(0, 10), expiryDate: c.expiryDate?.slice(0, 10) ?? "", verificationUrl: c.verificationUrl ?? "", evidenceUrl: c.evidenceUrl ?? "" });
    document.getElementById("certifications-form")?.scrollIntoView({ block: "nearest" });
  }

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.issuer.trim()) {
      toast.error("Enter the complete details");
      return;
    }
    if (!await mutate(editingId ? "PATCH" : "POST", form, editingId)) return;
    setEditingId(undefined);
    toast.success("Certification saved");
    setForm({
      name: "",
      issuer: "",
      credentialId: "",
      issueDate: "",
      expiryDate: "",
      verificationUrl: "",
      evidenceUrl: "",
    });
  };

  const onDelete = async (id: string) => {
    if (!await mutate("DELETE", undefined, id)) return;
    toast.success("Certification removed");
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert">{error}</p>}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Certifications</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add certifications with issuer, credential ID, dates, verification URL, and evidence upload.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>{editingId ? "Edit certification" : "Add Certification"}</CardTitle></CardHeader>
        <CardContent>
          <form id="certifications-form" onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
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
              <Label>Evidence URL (PDF/JPG/PNG ≤ 10MB)</Label>
              <Input type="url" value={form.evidenceUrl} onChange={e => setForm({ ...form, evidenceUrl: e.target.value })} />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button disabled={busy || !!error} type="submit">{editingId ? "Save changes" : "Save"}</Button>
              <Button type="button" variant="outline" onClick={() => { setEditingId(undefined); setForm({ name: "", issuer: "", credentialId: "", issueDate: "", expiryDate: "", verificationUrl: "", evidenceUrl: "" }); }}>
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
                        {c.issueDate?.slice(0, 10) || "—"} {c.expiryDate ? `→ ${c.expiryDate.slice(0, 10)}` : ""} {c.credentialId ? `• ${c.credentialId}` : ""} {c.evidenceUrl ? `• Evidence: ${c.evidenceUrl}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button type="button" variant="outline" disabled={busy || !!error} onClick={() => editRecord(c)}>Edit</Button>
                      <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" disabled={busy || !!error} onClick={() => onDelete(c.id)}>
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
