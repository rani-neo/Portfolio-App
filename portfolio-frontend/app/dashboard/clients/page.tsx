"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useRecords } from "@/lib/use-records";

type Client = {
  id: string;
  name: string;
  industry: string;
  companyId: string | null;
  company: { name: string } | null;
  privacy: "PUBLIC" | "PRIVATE" | "HIDDEN_NAME";
};

export default function ClientsPage() {
  const { items, busy, error, mutate } = useRecords<Client>("clients");
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const companies = useRecords<{ id: string; name: string }>("companies");
  const [companyId, setCompanyId] = useState("");
  const [privacy, setPrivacy] = useState<Client["privacy"]>("PUBLIC");


  const [editingId, setEditingId] = useState<string>();

  function editRecord(c: Client) {
    setEditingId(c.id);
    setName(c.name); setIndustry(c.industry ?? ""); setCompanyId(c.companyId ?? ""); setPrivacy(c.privacy);
    document.getElementById("clients-form")?.scrollIntoView({ block: "nearest" });
  }

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !industry.trim()) {
      toast.error("Enter the complete details");
      return;
    }
    if (!await mutate(editingId ? "PATCH" : "POST", { name, industry, companyId, privacy }, editingId)) return;
    setEditingId(undefined);
    toast.success("Client saved");
    setName("");
    setIndustry("");
    setCompanyId("");
    setPrivacy("PUBLIC");
  };

  const onDelete = async (id: string) => {
    if (!await mutate("DELETE", undefined, id)) return;
    toast.success("Client removed");
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert">{error}</p>}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Clients</h1>
        <p className="mt-1 text-sm text-slate-600">Add clients and set privacy controls.</p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>{editingId ? "Edit client" : "Add Client"}</CardTitle></CardHeader>
        <CardContent>
          <form id="clients-form" onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Client Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Industry *</Label>
              <Input value={industry} onChange={(e) => setIndustry(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Company (optional)</Label>
              <select className="w-full rounded-md border p-2" value={companyId} onChange={e => setCompanyId(e.target.value)}>
                <option value="">Select a company</option>
                {companies.items.map(company => <option key={company.id} value={company.id}>{company.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Privacy</Label>
              <select
                className="h-10 w-full rounded-md border bg-white px-3 text-sm"
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as Client["privacy"])}
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="HIDDEN_NAME">Hide client name</option>
                <option value="PRIVATE">PRIVATE</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button disabled={busy || !!error} type="submit">{editingId ? "Save changes" : "Save"}</Button>
              <Button type="button" variant="outline" onClick={() => { setEditingId(undefined); setName(""); setIndustry(""); setCompanyId(""); setPrivacy("PUBLIC"); }}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>Your Clients</CardTitle></CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-600">No clients yet.</p>
          ) : (
            <div className="space-y-3">
              {items.map((c) => (
                <div key={c.id} className="flex items-start justify-between rounded-xl border bg-white p-4">
                  <div>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-sm text-slate-600">
                      {c.industry} • {c.privacy} {c.company?.name ? `• ${c.company?.name}` : ""}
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
