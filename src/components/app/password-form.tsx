"use client";

import { useState } from "react";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function PasswordForm() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/password", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Could not update password");
      return;
    }
    toast.success("Password updated");
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <PasswordInput
        label="Current password"
        name="currentPassword"
        required
        value={form.currentPassword}
        onChange={(e) => update("currentPassword", e.target.value)}
      />
      <PasswordInput
        label="New password"
        name="newPassword"
        required
        value={form.newPassword}
        onChange={(e) => update("newPassword", e.target.value)}
        hint="At least 8 characters"
      />
      <PasswordInput
        label="Confirm new password"
        name="confirmPassword"
        required
        value={form.confirmPassword}
        onChange={(e) => update("confirmPassword", e.target.value)}
      />
      {error && <p className="text-xs text-loss">{error}</p>}
      <Button type="submit" loading={loading}>
        Update password
      </Button>
    </form>
  );
}
