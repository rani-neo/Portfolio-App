"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { clientApi } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PublishStatus = {
  publicSlug: string | null;
  isPublished: boolean;
  _count: { skills: number; projects: number };
};

export default function PublishPage() {
  const [status, setStatus] = useState<PublishStatus>();
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    clientApi<PublishStatus>("/api/bff/publish").then(data => {
      setStatus(data);
      setSlug(data.publicSlug ?? "");
    }).catch(error => setError(error.message));
  }, []);

  async function toggle(event: React.FormEvent) {
    event.preventDefault();
    if (!status) return;
    setBusy(true);
    try {
      const data = await clientApi<PublishStatus>("/api/bff/publish", "PUT", {
        published: !status.isPublished, slug: slug.trim().toLowerCase(),
      });
      setStatus(data);
      toast.success(data.isPublished ? "Portfolio published" : "Portfolio unpublished");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update publication");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle>Publish &amp; Share</CardTitle></CardHeader>
      <CardContent>
        {error && <p role="alert">{error}</p>}
        {!status && !error && <p>Loading publication status…</p>}
        {status && (
          <form onSubmit={toggle} className="space-y-4">
            <p>{status._count.skills} skills · {status._count.projects} projects</p>
            {!status.isPublished && (
              <div className="space-y-2">
                <Label htmlFor="slug">Public link name</Label>
                <Input id="slug" value={slug} onChange={event => setSlug(event.target.value)} minLength={3} maxLength={60} required />
                <p className="text-sm text-muted-foreground">Add at least one skill and one project to publish.</p>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Button disabled={busy || (!status.isPublished && (!status._count.skills || !status._count.projects))}>
                {status.isPublished ? "Unpublish" : "Publish"}
              </Button>
              {status.isPublished && <Button asChild variant="outline"><Link href={`/portfolio/${status.publicSlug}`}>Open public page</Link></Button>}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
