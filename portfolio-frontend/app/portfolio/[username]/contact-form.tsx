"use client";

import { useState } from "react";
import { clientApi } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ContactForm({ slug }: { slug: string }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setStatus("");
    try {
      await clientApi(`/api/contact/${slug}`, "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setStatus("Message sent.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }
  return <form onSubmit={send} className="grid max-w-lg gap-3">
    <Label htmlFor="contact-name">Name</Label><Input id="contact-name" name="name" required maxLength={100} />
    <Label htmlFor="contact-email">Email</Label><Input id="contact-email" name="email" type="email" required maxLength={254} />
    <Label htmlFor="contact-message">Message</Label>
    <textarea className="min-h-32 rounded-md border bg-background p-3" id="contact-message" name="message" required maxLength={3000} />
    <Button disabled={busy}>{busy ? "Sending…" : "Send message"}</Button>
    <p role="status">{status}</p>
  </form>;
}
