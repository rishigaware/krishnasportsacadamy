"use client";

export function LogoMark({ logoUrl, name = "Krishna Sports Academy", size = 40 }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        style={{ width: size, height: size }}
        className="object-contain rounded"
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: "var(--theme-primary)",
      }}
      className="relative flex items-center justify-center rounded-sm shrink-0 shadow-md overflow-hidden"
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="w-7 h-7 text-white"
        aria-hidden="true"
      >
        <path
          d="M20 4L34 11V22C34 29.5 27.9 34.8 20 37C12.1 34.8 6 29.5 6 22V11L20 4Z"
          stroke="currentColor"
          strokeWidth="2.2"
          fill="rgba(0,0,0,0.22)"
        />
        <path
          d="M14 13V27M14 20L24 13M18.5 17L26 27"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="square"
        />
        <rect x="11" y="29.5" width="18" height="2.4" fill="#F59E0B" />
      </svg>
    </div>
  );
}
