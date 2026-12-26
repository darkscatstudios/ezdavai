import { Sparkles } from "lucide-react";

interface BrandProps {
  variant?: "light" | "dark";
  small?: boolean;
  showSub?: boolean;
}

export function Brand({ variant = "light", small = false, showSub = true }: BrandProps) {
  return (
    <div className={`brand brand-${variant}${small ? " brand-small" : ""}`} aria-label="ezdavai, ruso desde cero">
      <span className="brand-mark" aria-hidden="true">
        <Sparkles size={small ? 14 : 17} strokeWidth={2.4} />
      </span>
      <span className="brand-text">
        <span className="brand-word">ezdavai</span>
        {showSub && <span className="brand-sub">ruso desde cero</span>}
      </span>
    </div>
  );
}
