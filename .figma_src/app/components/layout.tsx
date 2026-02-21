import { Outlet } from "react-router";
import Navbar from "./navbar";

export default function Layout() {
  return (
    <div
      className="relative min-h-screen bg-[#0a0a0a]"
      style={{ fontFamily: '"Space Mono", monospace' }}
    >
      {/* Subtle dot grid pattern */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #e8e4d9 0.5px, transparent 0.5px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative">
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
}
