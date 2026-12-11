import CopyToClipboard from "@/components/common/copy-to-clipboard";

export function GroupHeader({
  groupCode,
  groupName,
}: {
  groupCode: string;
  groupName: string;
}) {
  return (
    <div className="bg-card text-card-foreground flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 sm:p-5">
      <h1 className="text-2xl font-bold break-words">{groupName}</h1>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>Invite code</span>
        <code
          className="bg-muted rounded-md px-2 py-1"
          data-testid="invite-code"
        >
          {groupCode}
        </code>
        <CopyToClipboard
          label="Copy code"
          size="sm"
          textToCopy={groupCode}
          variant="ghost"
        />
      </div>
    </div>
  );
}
