import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  ShieldCheck,
  Lightbulb,
  Phone,
  Gift,
  ClipboardList,
  UserCheck,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router";
import RetroWindow from "../components/retro-window";
import SectionHeading from "../components/section-heading";
import GaugeChart from "../components/gauge-chart";

const mono = '"Space Mono", monospace';

const radarData = [
  { axis: "Tenure", value: 82 },
  { axis: "Price", value: 65 },
  { axis: "Contract", value: 90 },
  { axis: "Service", value: 45 },
  { axis: "Payment", value: 78 },
];

const recommendations = [
  {
    icon: Gift,
    text: "Offer a discounted long-term contract",
    detail: "Transition from month-to-month to annual plan with 20% discount",
  },
  {
    icon: Phone,
    text: "Schedule personal call from account manager",
    detail: "Direct outreach within 48 hours to address concerns",
  },
  {
    icon: UserCheck,
    text: "Provide loyalty bonus or free service month",
    detail: "Credit one month of service to demonstrate value",
  },
  {
    icon: ClipboardList,
    text: "Review and resolve open service tickets",
    detail: "Prioritize resolution of outstanding support issues",
  },
];

const riskFactors = [
  "Month-to-month contract",
  "Fiber optic internet",
  "Electronic check payment",
  "New customer (12 months)",
  "High charges ($70/mo)",
  "No online security",
];

const protectiveFactors = ["Has tech support", "Automatic payment"];

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10">
      {/* Back link */}
      <Link
        to="/predict"
        className="mb-6 inline-flex items-center gap-1.5 text-[#6b6560] transition-colors hover:text-[#e8e4d9]"
        style={{ fontFamily: mono, fontSize: "11px", fontWeight: 400 }}
      >
        <ArrowLeft className="h-3 w-3" />
        back to predict
      </Link>

      <SectionHeading
        title="Prediction Results"
        subtitle="// analysis complete — customer profile evaluated"
      />

      {/* Top two cards */}
      <div className="mb-5 grid grid-cols-2 gap-4">
        <RetroWindow title="output/churn_probability.out">
          <div
            className="mb-2 text-[#6b6560]"
            style={{
              fontFamily: mono,
              fontSize: "10px",
              fontWeight: 400,
              letterSpacing: "0.08em",
            }}
          >
            CHURN PROBABILITY
          </div>
          <div className="flex justify-center py-3">
            <GaugeChart value={78.5} />
          </div>
          <div className="mt-3 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded border border-[#ff5f57]/20 bg-[#ff5f57]/5 px-3.5 py-1.5">
              <AlertTriangle className="h-3 w-3 text-[#ff5f57]" />
              <span
                className="text-[#ff5f57]"
                style={{
                  fontFamily: mono,
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                }}
              >
                HIGH RISK
              </span>
              <span
                className="text-[#ff5f57]/60"
                style={{ fontFamily: mono, fontSize: "10px", fontWeight: 400 }}
              >
                — Immediate Action Required
              </span>
            </div>
          </div>
        </RetroWindow>

        <RetroWindow title="output/risk_profile.out">
          <div
            className="mb-2 text-[#6b6560]"
            style={{
              fontFamily: mono,
              fontSize: "10px",
              fontWeight: 400,
              letterSpacing: "0.08em",
            }}
          >
            RISK PROFILE
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="65%">
              <PolarGrid stroke="#2a2a2a" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{
                  fill: "#6b6560",
                  fontSize: 10,
                  fontFamily: mono,
                }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />
              <Radar
                dataKey="value"
                stroke="#818cf8"
                fill="#818cf8"
                fillOpacity={0.1}
                strokeWidth={1.5}
              />
            </RadarChart>
          </ResponsiveContainer>
        </RetroWindow>
      </div>

      {/* Recommendations */}
      <div className="mb-5">
        <RetroWindow title="output/recommendations.log">
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb className="h-3.5 w-3.5 text-[#818cf8]" />
            <span
              className="text-[#e8e4d9]"
              style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
            >
              Recommended Actions
            </span>
          </div>
          <div className="space-y-2">
            {recommendations.map((rec, i) => {
              const Icon = rec.icon;
              return (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded border border-[#2a2a2a] bg-[#0a0a0a] p-3 transition-colors hover:border-[#818cf8]/20"
                  style={{ borderLeft: "2px solid #818cf8" }}
                >
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#818cf8]/20 bg-[#818cf8]/5">
                    <Icon className="h-3 w-3 text-[#818cf8]" />
                  </div>
                  <div>
                    <div
                      className="text-[#e8e4d9]"
                      style={{
                        fontFamily: mono,
                        fontSize: "11px",
                        fontWeight: 700,
                      }}
                    >
                      {rec.text}
                    </div>
                    <div
                      className="mt-0.5 text-[#6b6560]"
                      style={{
                        fontFamily: mono,
                        fontSize: "10px",
                        fontWeight: 400,
                      }}
                    >
                      {rec.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </RetroWindow>
      </div>

      {/* Risk / Protective factors */}
      <div className="grid grid-cols-2 gap-4 pb-12">
        <RetroWindow title="output/risk_factors.log" variant="danger">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-[#ff5f57]" />
            <span
              className="text-[#e8e4d9]"
              style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
            >
              Risk Factors
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {riskFactors.map((f) => (
              <span
                key={f}
                className="rounded border border-[#ff5f57]/20 bg-[#ff5f57]/5 px-2.5 py-1 text-[#ff5f57]"
                style={{
                  fontFamily: mono,
                  fontSize: "10px",
                  fontWeight: 400,
                }}
              >
                {f}
              </span>
            ))}
          </div>
        </RetroWindow>

        <RetroWindow title="output/protective_factors.log" variant="success">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#28c840]" />
            <span
              className="text-[#e8e4d9]"
              style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
            >
              Protective Factors
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {protectiveFactors.map((f) => (
              <span
                key={f}
                className="rounded border border-[#28c840]/20 bg-[#28c840]/5 px-2.5 py-1 text-[#28c840]"
                style={{
                  fontFamily: mono,
                  fontSize: "10px",
                  fontWeight: 400,
                }}
              >
                {f}
              </span>
            ))}
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
