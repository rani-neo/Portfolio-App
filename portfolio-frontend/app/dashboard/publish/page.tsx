"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const KEY = "portfoliapp_publish";
const PROFILE_KEY = "portfoliapp_profile";
const SKILLS_KEY = "portfoliapp_skills";
const PROJECTS_KEY = "portfoliapp_projects";

export default function PublishPage() {
  const [published, setPublished] = useState(false);
  const [username, setUsername] = useState("rashmi"); // demo; later use real username from account

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      setPublished(!!parsed.published);
      setUsername(parsed.username || "rashmi");
    }
  }, []);

  const skillCount = useMemo(() => {
    const raw = localStorage.getItem(SKILLS_KEY);
    return raw ? JSON.parse(raw).length : 0;
  }, [published]);

  const projectCount = useMemo(() => {
    const raw = localStorage.getItem(PROJECTS_KEY);
    return raw ? JSON.parse(raw).length : 0;
  }, [published]);

  const canPublish = skillCount >= 1 && projectCount >= 1;

  const togglePublish = () => {
    if (!canPublish && !published) {
      toast.error("To publish, add at least 1 skill and 1 project.");
      return;
    }
    const next = !published;
    setPublished(next);
    localStorage.setItem(KEY, JSON.stringify({ published: next, username }));
    toast.success(next ? "Portfolio published" : "Portfolio unpublished");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Publish & Share</h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish your portfolio and share a public link.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Publish status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-slate-700">
            Skills: <b>{skillCount}</b> • Projects: <b>{projectCount}</b>
          </div>

          <div className="text-sm text-slate-600">
            Requirement: At least <b>1 skill</b> and <b>1 project</b> before publishing.
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={togglePublish} variant={published ? "outline" : "default"}>
              {published ? "Unpublish" : "Publish"}
            </Button>

            {published ? (
              <Button asChild variant="outline">
                <Link href={`/portfolio/${username}`}>Open public page</Link>
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
