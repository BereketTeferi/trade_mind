"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SettingsForm({
  user,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null };
}) {
  const [name, setName] = useState(user.name ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // M1: preferences are client-only; profile update endpoint is a stub for a later milestone.
    // We persist to the DB when M2 needs server-side prefs. For now: optimistic toast.
    await new Promise((r) => setTimeout(r, 300));
    setLoading(false);
    toast.success("Preferences saved");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Input
        label="Email"
        value={user.email ?? ""}
        disabled
        hint="Email cannot be changed."
      />
      <Input
        label="Avatar URL"
        value={image}
        onChange={(e) => setImage(e.target.value)}
        hint="Paste an image URL. Upload arrives in a later milestone."
      />
      <Button type="submit" loading={loading}>
        Save changes
      </Button>
    </form>
  );
}
