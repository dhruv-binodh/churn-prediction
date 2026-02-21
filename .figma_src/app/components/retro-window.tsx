import { ReactNode } from "react";

interface RetroWindowProps {
  title: string;
  children: ReactNode;
  className?: string;
  variant?: "default" | "dark" | "danger" | "success";
}

export default function RetroWindow({
  title,
  children,
  className = "",
  variant = "default",
}: RetroWindowProps) {
  const borderColor =
    variant === "danger"
      ? "border-[#ff5f57]/25"
      : variant === "success"
        ? "border-[#28c840]/25"
        : "border-[#2a2a2a]";

  const titleBarBg =
    variant === "danger"
      ? "bg-[#ff5f57]/[0.03]"
      : variant === "success"
        ? "bg-[#28c840]/[0.03]"
        : "bg-[#1a1a1a]";

  return (
    <div
      className={`overflow-hidden rounded-lg border ${borderColor} bg-[#141414] ${className}`}
    >
      {/* Title bar */}
      <div
        className={`flex items-center gap-2.5 border-b ${borderColor} ${titleBarBg} px-3.5 py-2`}
      >
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span
          className="text-[#8a8578]"
          style={{
            fontFamily: '"Space Mono", monospace',
            fontSize: "11px",
            fontWeight: 400,
            letterSpacing: "0.04em",
          }}
        >
          {title}
        </span>
      </div>
      {/* Content */}
      <div className="p-4">{children}</div>
    </div>
  );
}