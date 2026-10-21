import { CircleAlert } from "lucide-react";

type MessageErreurProps = {
  message?: string | null;
};

export function MessageErreur({ message }: MessageErreurProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-foreground"
    >
      <CircleAlert
        className="mt-0.5 size-4 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <p>{message}</p>
    </div>
  );
}
