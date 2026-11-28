"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { clientApi } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sections = {
  showProjects: "Projects", showSkills: "Skills", showCompanies: "Experience",
  showClients: "Clients", showCerts: "Certifications", showKPIs: "KPIs",
  showContactForm: "Contact form",
};
type Section = keyof typeof sections;
type Settings = Record<Section, boolean>;
type Message = { id: string; name: string; email: string; subject: string | null; message: string; createdAt: string; read: boolean };

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>();
  const [messages, setMessages] = useState<Message[]>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    clientApi<Settings>("/api/bff/settings").then(setSettings).catch(error => setError(error.message));
    clientApi<Message[]>("/api/bff/messages").then(setMessages).catch(error => setError(error.message));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await clientApi("/api/bff/settings", "PUT", settings);
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  async function markRead(id: string) {
    try {
      const updated = await clientApi<Message>(`/api/bff/messages/${id}`, "PATCH");
      setMessages(current => current?.map(message => message.id === id ? updated : message));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update message");
    }
  }

  return <div className="space-y-6">
    <h1 className="text-xl font-semibold">Portfolio settings</h1>
    {error && <p role="alert">{error}</p>}
    <Card>
      <CardHeader><CardTitle>Public sections</CardTitle></CardHeader>
      <CardContent>
        {settings ? <form onSubmit={save} className="space-y-3">
          {(Object.keys(sections) as Section[]).map(key => (
            <label className="flex items-center gap-3" key={key}>
              <input type="checkbox" checked={settings[key]} onChange={event => setSettings({ ...settings, [key]: event.target.checked })} />
              {sections[key]}
            </label>
          ))}
          <Button disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>
        </form> : !error && <p>Loading settings…</p>}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Contact inbox</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {!messages && !error && <p>Loading messages…</p>}
        {messages?.length === 0 && <p>No messages yet.</p>}
        {messages?.map(message => <article key={message.id} className="space-y-2 rounded-lg border p-4">
          <h3 className="font-semibold">{message.subject || message.name}</h3>
          <p className="text-sm text-muted-foreground">{message.name} · {message.email} · {message.createdAt.slice(0, 10)}</p>
          <p className="whitespace-pre-wrap break-words">{message.message}</p>
          {!message.read && <Button type="button" variant="outline" onClick={() => markRead(message.id)}>Mark as read</Button>}
        </article>)}
      </CardContent>
    </Card>
  </div>;
}
