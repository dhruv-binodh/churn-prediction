import { Link, useLocation } from "react-router";
import { Activity, Layers, BarChart3, Cpu } from "lucide-react";

const navItems = [
  { label: "Predict", path: "/predict", icon: Activity },
  { label: "Batch", path: "/batch", icon: Layers },
  { label: "Insights", path: "/insights", icon: BarChart3 },
  { label: "Models", path: "/models", icon: Cpu },
];

const mono = '"Space Mono", monospace';

export default function Navbar() {
  const location = useLocation();
  const currentPath =
    location.pathname === "/" ? "/predict" : location.pathname;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#2a2a2a] bg-[#0a0a0a]/90 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded border border-[#818cf8]/40 bg-[#818cf8]/10">
            <Activity className="h-3 w-3 text-[#818cf8]" />
          </div>
          <span
            className="tracking-wide text-[#e8e4d9]"
            style={{ fontFamily: mono, fontSize: "13px", fontWeight: 700 }}
          >
            ChurnPro
          </span>
        </Link>

        <div className="flex items-center gap-0.5">
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 transition-all ${
                  isActive
                    ? "bg-[#818cf8]/10 text-[#818cf8]"
                    : "text-[#6b6560] hover:bg-[#1a1a1a] hover:text-[#a09a90]"
                }`}
                style={{
                  fontFamily: mono,
                  fontSize: "11px",
                  fontWeight: 400,
                  letterSpacing: "0.03em",
                }}
              >
                <Icon
                  className={`h-3 w-3 ${isActive ? "text-[#818cf8]" : ""}`}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
