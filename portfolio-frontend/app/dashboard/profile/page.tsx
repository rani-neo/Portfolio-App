"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function DashboardProfilePage() {
  const { data: session } = useSession();

  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState("FULL_STACK");
  const [location, setLocation] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ LOAD PROFILE DATA
  useEffect(() => {
    const loadProfile = async () => {
      if (!session?.user?.email) return;

      try {
        const res = await fetch(
          "/api/bff/profile"
        );

        if (!res.ok) throw new Error("Could not load your profile");

        const data = await res.json();

        setHeadline(data.headline || "");
        setBio(data.bio || "");
        setRole(data.role || "FULL_STACK");
        setLocation(data.location || "");
        setAvatarUrl(data.avatarUrl || "");

        const linkedin = data.socials?.find(
          (s: { platform: string; url: string }) => s.platform === "LinkedIn"
        );
        const github = data.socials?.find(
          (s: { platform: string; url: string }) => s.platform === "GitHub"
        );

        setLinkedinUrl(linkedin?.url || "");
        setGithubUrl(github?.url || "");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not load profile");
      }
    };

    loadProfile();
  }, [session?.user?.email]);

  // ✅ SAVE PROFILE
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user?.email) {
      toast.error("You must be logged in");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "/api/bff/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            headline,
            bio,
            role,
            location,
            avatarUrl,
            linkedinUrl,
            githubUrl,
          }),
        }
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        console.error("Profile update failed:", {
          status: res.status,
          data,
        });

        throw new Error(
          data?.error || data?.message || "Failed to update profile"
        );
      }

      toast.success("Profile updated successfully");

      // ✅ reload to show updated values

    } catch (err) {
      console.error("Save failed:", err);
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Edit Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your portfolio details up to date.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Headline</Label>
              <Input value={headline} onChange={(e) => setHeadline(e.target.value)} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Bio</Label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="min-h-[120px] w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="FULL_STACK">Full Stack</option>
                <option value="AWS_DEVOPS">AWS DevOps</option>
                <option value="DATA_ANALYST">Data Analyst</option>
                <option value="BUSINESS_ANALYST">Business Analyst</option>
                <option value="PROJECT_MANAGER">Project Manager</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Avatar URL</Label>
              <Input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>LinkedIn</Label>
              <Input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>GitHub</Label>
              <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}