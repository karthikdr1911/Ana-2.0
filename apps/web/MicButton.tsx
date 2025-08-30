// apps/web/components/MicButton.tsx
"use client";

import { useState } from "react";

type MicButtonProps = {
  recording?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function MicButton({ recording, onClick, className }: MicButtonProps) {
  const [localRec, setLocalRec] = useState<boolean>(!!recording);

  const handleClick = () => {
    setLocalRec((v) => !v);
    if (onClick) onClick();
  };

  return (
    <button
      type="button"
      aria-label="Mic"
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition ${className ?? ""}`}
    >
      {localRec ? "● Recording" : "🎤 Start Mic"}
    </button>
  );
}
