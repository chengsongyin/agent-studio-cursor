"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { approveRelease } from "@/app/actions";
import type { ReleaseRecord } from "@/lib/types";

export function ReleaseApproveButton({ release }: { release: ReleaseRecord }) {
  const router = useRouter();

  if (release.status !== "pending_review") return null;

  const handleApprove = async () => {
    try {
      await approveRelease(release.id);
      toast.success("Release approved");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Approval failed");
    }
  };

  return (
    <Button size="sm" variant="outline" onClick={handleApprove}>
      Approve Release
    </Button>
  );
}
