"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";

export function DangerZone() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function deleteAccount() {
    setLoading(true);
    const res = await fetch("/api/auth/account", { method: "DELETE" });
    setLoading(false);
    if (!res.ok) {
      toast.error("Could not delete account");
      return;
    }
    await signOut({ redirect: false });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm text-fg">Delete account</p>
        <p className="text-xs text-fg-muted">
          Permanently remove your account and all associated data. This cannot
          be undone.
        </p>
      </div>
      <Button variant="danger" onClick={() => setConfirmOpen(true)}>
        Delete account
      </Button>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Delete account?"
      >
        <div className="space-y-4">
          <p className="text-sm text-fg-muted">
            This permanently deletes your account and all data. There is no
            recovery.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={loading}
              onClick={deleteAccount}
            >
              Delete forever
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
