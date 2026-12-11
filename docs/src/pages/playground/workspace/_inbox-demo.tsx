import { WORKSPACE_PALETTE_ID } from "@/components/workspace-palette";
import { useWorkspace, workspace } from "@/lib/workspace-store";
import { useCommandActions } from "@cmdi/radix";

/** The live part of the Inbox page (inbox.astro): its commands, the unread count and a button. */
export function InboxDemo() {
  const { unread } = useWorkspace();

  // The label and the disabled flag follow the unread count. The stable id keeps it one command
  // while its label changes.
  useCommandActions(WORKSPACE_PALETTE_ID, [
    {
      id: "inbox-mark-all-read",
      value: unread === 0 ? "Mark all as read" : `Mark ${unread} messages as read`,
      keywords: ["inbox", "unread"],
      disabled: unread === 0,
      onSelect: workspace.markAllRead,
    },
    {
      value: "Receive a test message",
      keywords: ["inbox", "new"],
      onSelect: workspace.receiveMessage,
    },
  ]);

  return (
    <>
      <p className="text-sm">
        {unread === 0 ? "No unread messages." : `${unread} unread messages.`}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          data-testid="inbox-receive"
          onClick={workspace.receiveMessage}
          className="rounded-md border px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
        >
          Receive a test message
        </button>
      </div>
    </>
  );
}
