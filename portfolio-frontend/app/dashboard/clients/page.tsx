"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const KEY = "portfoliapp_clients";

type Client = {
  id: string;
  name: string;
  industry: string;
  companyOptional: string;
  privacy: "PUBLIC" | "PRIVATE";
};

export default function ClientsPage() {
  const [items, setItems] = useState<Client[]>([]);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [companyOptional, setCompanyOptional] = useState("");
  const [privacy, setPrivacy] = useState<Client["privacy"]>("PUBLIC");

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setItems(JSON.parse(raw));
  }, []);

  const save = (next: Client[]) => {
    setItems(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !industry.trim()) {
      toast.error("Enter the complete details");
      return;
    }
    const next: Client[] = [
      { id: crypto.randomUUID(), name: name.trim(), industry: industry.trim(), companyOptional: companyOptional.trim(), privacy },
      ...items,
    ];
    save(next);
    toast.success("Client saved");
    setName("");
    setIndustry("");
    setCompanyOptional("");
    setPrivacy("PUBLIC");
  };

  const onDelete = (id: string) => {
    save(items.filter((x) => x.id !== id));
    toast.success("Client removed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Clients</h1>
        <p className="mt-1 text-sm text-slate-600">Add clients and set privacy controls.</p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader><CardTitle>Add Client</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onAdd} className="grid gap-4 md:grid-cols-2">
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
              <Input value={companyOptional} onChange={(e) => setCompanyOptional(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Privacy</Label>
              <select
                className="h-10 w-full rounded-md border bg-white px-3 text-sm"
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as Client["privacy"])}
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="PRIVATE">PRIVATE</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button type="submit">Save</Button>
              <Button type="button" variant="outline" onClick={() => { setName(""); setIndustry(""); setCompanyOptional(""); setPrivacy("PUBLIC"); }}>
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
                      {c.industry} • {c.privacy} {c.companyOptional ? `• ${c.companyOptional}` : ""}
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
