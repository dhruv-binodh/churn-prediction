import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import RetroWindow from "../components/retro-window";
import SectionHeading from "../components/section-heading";

const mono = '"Space Mono", monospace';

const metrics = [
  { label: "TOTAL CUSTOMERS", value: "7,043", color: "#818cf8" },
  { label: "CHURN RATE", value: "26.5%", color: "#ff5f57" },
  { label: "AVG MONTHLY", value: "$64.76", color: "#febc2e" },
  { label: "AVG TENURE", value: "32.4 mo", color: "#28c840" },
];

const contractData = [
  { name: "Month-to-month", rate: 43, fill: "#ff5f57" },
  { name: "One year", rate: 11, fill: "#febc2e" },
  { name: "Two year", rate: 3, fill: "#28c840" },
];

const internetData = [
  { name: "Fiber optic", rate: 42, fill: "#ff5f57" },
  { name: "DSL", rate: 19, fill: "#febc2e" },
  { name: "No internet", rate: 7, fill: "#28c840" },
];

const paymentData = [
  { name: "Electronic check", rate: 45, fill: "#ff5f57" },
  { name: "Mailed check", rate: 22, fill: "#febc2e" },
  { name: "Bank transfer", rate: 17, fill: "#28c840" },
  { name: "Credit card", rate: 15, fill: "#28c840" },
];

const monthlyChargesDistribution = Array.from({ length: 20 }, (_, i) => {
  const x = 18 + i * 5.1;
  const retained = Math.max(
    0,
    280 * Math.exp(-0.5 * Math.pow((x - 40) / 22, 2))
  );
  const churned = Math.max(
    0,
    140 * Math.exp(-0.5 * Math.pow((x - 80) / 18, 2))
  );
  return {
    range: `$${Math.round(x)}`,
    Retained: Math.round(retained),
    Churned: Math.round(churned),
  };
});

const tenureDistribution = Array.from({ length: 18 }, (_, i) => {
  const x = i * 4;
  const retained = Math.max(
    0,
    180 * Math.exp(-0.5 * Math.pow((x - 40) / 24, 2)) +
      80 * Math.exp(-0.5 * Math.pow((x - 8) / 10, 2))
  );
  const churned = Math.max(
    0,
    200 * Math.exp(-0.5 * Math.pow((x - 4) / 10, 2))
  );
  return {
    range: `${x}mo`,
    Retained: Math.round(retained),
    Churned: Math.round(churned),
  };
});

const riskBullets = [
  "Month-to-month contracts have 43% churn rate, 4x higher than annual contracts",
  "Fiber optic customers churn at 42%, over 2x the rate of DSL customers",
  "Electronic check users have the highest churn rate at 45%",
  "Customers with tenure under 12 months are 3x more likely to churn",
  "High monthly charges (>$70) correlate with significantly higher churn risk",
];

const protectiveBullets = [
  "Two-year contracts reduce churn to just 3%, the lowest across all segments",
  "Customers with online security and tech support have 50% lower churn",
  "Bank transfer and credit card users show stable, low churn rates",
  "Tenure beyond 36 months dramatically reduces churn probability",
  "Bundled service subscribers demonstrate significantly higher retention",
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded border border-[#2a2a2a] bg-[#141414] px-3 py-2">
        <p
          className="text-[#e8e4d9]"
          style={{ fontFamily: mono, fontSize: "10px", fontWeight: 700 }}
        >
          {label}
        </p>
        {payload.map(
          (
            entry: { name: string; value: number; color: string },
            idx: number
          ) => (
            <p
              key={idx}
              style={{
                fontFamily: mono,
                fontSize: "10px",
                fontWeight: 400,
                color: entry.color,
              }}
            >
              {entry.name}: {entry.value}
              {typeof entry.value === "number" &&
              entry.name !== "Retained" &&
              entry.name !== "Churned"
                ? "%"
                : ""}
            </p>
          )
        )}
      </div>
    );
  }
  return null;
};

function ChartLegend() {
  return (
    <div className="mt-3 flex items-center justify-center gap-4">
      <div className="flex items-center gap-1.5">
        <div className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
        <span
          className="text-[#6b6560]"
          style={{ fontFamily: mono, fontSize: "9px", fontWeight: 400 }}
        >
          Retained
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
        <span
          className="text-[#6b6560]"
          style={{ fontFamily: mono, fontSize: "9px", fontWeight: 400 }}
        >
          Churned
        </span>
      </div>
    </div>
  );
}

export default function InsightsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10">
      <SectionHeading
        title="Data Insights"
        subtitle="// comprehensive analysis of customer churn patterns"
      />

      {/* Metric cards */}
      <div className="mb-8 grid grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="relative overflow-hidden rounded-lg border border-[#2a2a2a] bg-[#141414] p-4"
          >
            <div
              className="absolute inset-x-0 top-0 h-px"
              style={{ background: m.color, opacity: 0.5 }}
            />
            <div
              style={{
                fontFamily: mono,
                fontSize: "22px",
                fontWeight: 700,
                lineHeight: "1.2",
                color: m.color,
              }}
            >
              {m.value}
            </div>
            <div
              className="mt-1 text-[#6b6560]"
              style={{
                fontFamily: mono,
                fontSize: "9px",
                fontWeight: 400,
                letterSpacing: "0.1em",
              }}
            >
              {m.label}
            </div>
          </div>
        ))}
      </div>

      {/* Charts 2x2 */}
      <div className="mb-5 grid grid-cols-2 gap-4">
        <RetroWindow title="charts/churn_by_contract.svg">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={contractData}
              layout="vertical"
              margin={{ left: 10, right: 20, top: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1a1a1a"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 50]}
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{
                  fontSize: 10,
                  fill: "#8a8578",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
                width={120}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="rate" radius={[0, 3, 3, 0]} barSize={22}>
                {contractData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </RetroWindow>

        <RetroWindow title="charts/churn_by_internet.svg">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={internetData}
              layout="vertical"
              margin={{ left: 10, right: 20, top: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1a1a1a"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 50]}
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{
                  fontSize: 10,
                  fill: "#8a8578",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="rate" radius={[0, 3, 3, 0]} barSize={22}>
                {internetData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </RetroWindow>

        <RetroWindow title="charts/monthly_charges_dist.svg">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={monthlyChargesDistribution}
              margin={{ left: -10, right: 10, top: 5, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
              <XAxis
                dataKey="range"
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="Retained"
                stroke="#28c840"
                fill="#28c840"
                fillOpacity={0.08}
                strokeWidth={1.5}
              />
              <Area
                type="monotone"
                dataKey="Churned"
                stroke="#ff5f57"
                fill="#ff5f57"
                fillOpacity={0.08}
                strokeWidth={1.5}
              />
            </AreaChart>
          </ResponsiveContainer>
          <ChartLegend />
        </RetroWindow>

        <RetroWindow title="charts/tenure_dist.svg">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={tenureDistribution}
              margin={{ left: -10, right: 10, top: 5, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
              <XAxis
                dataKey="range"
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="Retained"
                stroke="#28c840"
                fill="#28c840"
                fillOpacity={0.08}
                strokeWidth={1.5}
              />
              <Area
                type="monotone"
                dataKey="Churned"
                stroke="#ff5f57"
                fill="#ff5f57"
                fillOpacity={0.08}
                strokeWidth={1.5}
              />
            </AreaChart>
          </ResponsiveContainer>
          <ChartLegend />
        </RetroWindow>
      </div>

      {/* Payment method chart */}
      <div className="mb-5">
        <RetroWindow title="charts/churn_by_payment.svg">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={paymentData}
              margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1a1a1a"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 10,
                  fill: "#8a8578",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{
                  fontSize: 9,
                  fill: "#6b6560",
                  fontFamily: mono,
                }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
                domain={[0, 50]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="rate" radius={[3, 3, 0, 0]} barSize={48}>
                {paymentData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </RetroWindow>
      </div>

      {/* Insight summaries */}
      <div className="grid grid-cols-2 gap-4 pb-12">
        <RetroWindow title="analysis/risk_factors.md" variant="danger">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-[#ff5f57]" />
            <span
              className="text-[#e8e4d9]"
              style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
            >
              Risk Factors
            </span>
          </div>
          <ul className="space-y-2">
            {riskBullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span
                  className="mt-1 shrink-0 text-[#ff5f57]"
                  style={{ fontFamily: mono, fontSize: "10px" }}
                >
                  &gt;
                </span>
                <span
                  className="text-[#8a8578]"
                  style={{
                    fontFamily: mono,
                    fontSize: "11px",
                    fontWeight: 400,
                    lineHeight: "1.6",
                  }}
                >
                  {b}
                </span>
              </li>
            ))}
          </ul>
        </RetroWindow>

        <RetroWindow title="analysis/protective_factors.md" variant="success">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#28c840]" />
            <span
              className="text-[#e8e4d9]"
              style={{ fontFamily: mono, fontSize: "12px", fontWeight: 700 }}
            >
              Protective Factors
            </span>
          </div>
          <ul className="space-y-2">
            {protectiveBullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span
                  className="mt-1 shrink-0 text-[#28c840]"
                  style={{ fontFamily: mono, fontSize: "10px" }}
                >
                  &gt;
                </span>
                <span
                  className="text-[#8a8578]"
                  style={{
                    fontFamily: mono,
                    fontSize: "11px",
                    fontWeight: 400,
                    lineHeight: "1.6",
                  }}
                >
                  {b}
                </span>
              </li>
            ))}
          </ul>
        </RetroWindow>
      </div>
    </div>
  );
}
