import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";

type Status = "idle" | "copied" | "failed";

interface CopyButtonProps {
  value: string;
  /** Text button ("Copy") when true, compact icon-only button otherwise. */
  withLabel?: boolean;
}

/** Copies `value` to the clipboard and gives visible + screen-reader feedback. */
export function CopyButton({ value, withLabel = false }: CopyButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      // Clipboard API needs a secure context (https or localhost) and user permission.
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  const label =
    status === "copied" ? "Copied!" : status === "failed" ? "Copy failed" : "Copy";

  return (
    <Button
      type="button"
      variant="outline"
      size={withLabel ? "sm" : "icon"}
      onClick={copy}
      aria-label={withLabel ? undefined : "Copy short link"}
      title={label}
    >
      {status === "copied" ? <Check className="text-green-600" /> : <Copy />}
      {withLabel && label}
      <span className="sr-only" role="status">
        {status === "idle" ? "" : label}
      </span>
    </Button>
  );
}
