import { useWorkspace } from "@/lib/workspace-store";

/** The live unread count next to the Inbox link. */
export function UnreadBadge() {
  const { unread } = useWorkspace();

  if (unread === 0) {
    return null;
  }

  return (
    <span
      data-testid="workspace-unread"
      className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground"
    >
      {unread}
    </span>
  );
}
