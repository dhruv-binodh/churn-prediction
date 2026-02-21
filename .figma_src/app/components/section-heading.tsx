const mono = '"Space Mono", monospace';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
}

export default function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="mt-1 h-4 w-0.5 bg-[#818cf8]" />
      <div>
        <h2
          className="text-[#e8e4d9]"
          style={{
            fontFamily: mono,
            fontSize: "14px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            lineHeight: "1.3",
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className="mt-1 text-[#6b6560]"
            style={{ fontFamily: mono, fontSize: "11px", fontWeight: 400 }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
