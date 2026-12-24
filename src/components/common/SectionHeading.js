"use client";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  light = false,
}) {
  const alignClass = align === "center" ? "text-center mx-auto max-w-2xl" : "max-w-2xl";
  return (
    <div className={alignClass}>
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] mb-3 ${
            align === "center" ? "justify-center" : ""
          }`}
          style={{ color: light ? "#F59E0B" : "var(--theme-primary)" }}
        >
          <span
            className="h-[2px] w-7 inline-block"
            style={{ backgroundColor: light ? "#F59E0B" : "var(--theme-primary)" }}
          />
          {eyebrow}
        </div>
      )}
      <h2
        className="font-display-theme uppercase font-bold tracking-tight leading-[1.06]"
        style={{
          fontSize: "calc(clamp(2rem, 4vw, 3.1rem) * (var(--theme-heading-size, 100%) / 100%))",
          color: light ? "#FFFFFF" : "var(--theme-heading)",
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="mt-3 text-base sm:text-lg leading-relaxed"
          style={{ color: light ? "rgba(255,255,255,0.78)" : "var(--theme-text)", opacity: light ? 1 : 0.85 }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
