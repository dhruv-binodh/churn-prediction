const mono = '"Space Mono", monospace';

interface GaugeChartProps {
  value: number;
}

export default function GaugeChart({ value }: GaugeChartProps) {
  const size = 200;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = center - strokeWidth - 10;

  const startAngle = 135;
  const endAngle = 405;
  const sweepAngle = endAngle - startAngle;

  const polarToCartesian = (angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return {
      x: center + radius * Math.cos(rad),
      y: center + radius * Math.sin(rad),
    };
  };

  const describeArc = (start: number, end: number) => {
    const s = polarToCartesian(start);
    const e = polarToCartesian(end);
    const largeArc = end - start > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  };

  const valueAngle = startAngle + (value / 100) * sweepAngle;

  const getColor = (v: number) => {
    if (v <= 30) return "#28c840";
    if (v <= 60) return "#febc2e";
    return "#ff5f57";
  };

  const color = getColor(value);

  const ticks = [0, 30, 60, 100];

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size * 0.72}
        viewBox={`0 0 ${size} ${size * 0.78}`}
      >
        {/* Background arc */}
        <path
          d={describeArc(startAngle, endAngle)}
          fill="none"
          stroke="#2a2a2a"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Colored segments - subtle */}
        <path
          d={describeArc(startAngle, startAngle + sweepAngle * 0.3)}
          fill="none"
          stroke="#28c840"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity={0.15}
        />
        <path
          d={describeArc(
            startAngle + sweepAngle * 0.3,
            startAngle + sweepAngle * 0.6
          )}
          fill="none"
          stroke="#febc2e"
          strokeWidth={strokeWidth}
          opacity={0.15}
        />
        <path
          d={describeArc(startAngle + sweepAngle * 0.6, endAngle)}
          fill="none"
          stroke="#ff5f57"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity={0.15}
        />

        {/* Value arc */}
        {value > 0 && (
          <path
            d={describeArc(startAngle, Math.min(valueAngle, endAngle))}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}

        {/* Tick labels */}
        {ticks.map((tick) => {
          const angle = startAngle + (tick / 100) * sweepAngle;
          const pos = polarToCartesian(angle);
          const labelOffset = 20;
          const rad = ((angle - 90) * Math.PI) / 180;
          return (
            <text
              key={tick}
              x={pos.x + labelOffset * Math.cos(rad)}
              y={pos.y + labelOffset * Math.sin(rad)}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#6b6560"
              style={{ fontFamily: mono, fontSize: "9px", fontWeight: 400 }}
            >
              {tick}
            </text>
          );
        })}

        {/* Center value */}
        <text
          x={center}
          y={center - 4}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          style={{ fontFamily: mono, fontSize: "28px", fontWeight: 700 }}
        >
          {value}%
        </text>
        <text
          x={center}
          y={center + 16}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#6b6560"
          style={{
            fontFamily: mono,
            fontSize: "9px",
            fontWeight: 400,
            letterSpacing: "0.1em",
          }}
        >
          CHURN RISK
        </text>
      </svg>
    </div>
  );
}
