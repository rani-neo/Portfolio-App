"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/lib/client-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import GoogleAuth from "@/components/google-auth";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name"));
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    setError("");
    setLoading(true);
    try {
      await clientApi("/api/register", "POST", { name, email, password });
      const result = await signIn("credentials", { email, password, redirect: false });
      router.replace(result?.ok ? "/dashboard" : "/login");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not create account");
    } finally {
      setLoading(false);
    }
  }

  return <main className="flex min-h-screen items-center justify-center px-4">
    <Card className="w-full max-w-md">
      <CardHeader><CardTitle>Create an account</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <GoogleAuth label="Sign up with Google" />
        <form onSubmit={register} className="grid gap-3">
          <Label htmlFor="name">Name</Label><Input id="name" name="name" autoComplete="name" required />
          <Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" required />
          <Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button disabled={loading}>{loading ? "Creating account…" : "Create account"}</Button>
        </form>
        <p className="mt-4 text-sm">Already registered? <Link className="underline" href="/login">Sign in</Link></p>
      </CardContent>
    </Card>
  </main>;
}
