export type IconName =
  | "book"
  | "arrow-left"
  | "arrow-right"
  | "home"
  | "call"
  | "put"
  | "target"
  | "calendar"
  | "coin"
  | "clock"
  | "shield"
  | "trend-up"
  | "trend-down"
  | "delta"
  | "gamma"
  | "theta"
  | "vega"
  | "rho"
  | "beta"
  | "volatility"
  | "question"
  | "check"
  | "alert"
  | "chart"
  | "spark"
  | "info"
  | "scale"
  | "contract"
  | "build"
  | "table"
  | "percent"
  | "chevron-down"
  | "close"
  | "sun"
  | "moon"
  | "settings"
  | "flag-en"
  | "flag-es";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "book" && (
        <>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
        </>
      )}
      {name === "arrow-left" && (
        <>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </>
      )}
      {name === "arrow-right" && (
        <>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </>
      )}
      {name === "home" && (
        <>
          <path d="m3 11 9-8 9 8" />
          <path d="M5 10v10h14V10" />
          <path d="M9 20v-6h6v6" />
        </>
      )}
      {name === "call" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M9 15 15 9" />
          <path d="M10 9h5v5" />
        </>
      )}
      {name === "put" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M9 9 15 15" />
          <path d="M10 15h5v-5" />
        </>
      )}
      {name === "target" && (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </>
      )}
      {name === "calendar" && (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 11h18" />
        </>
      )}
      {name === "coin" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v10" />
          <path d="M14.5 9.5c0-1.1-1.1-2-2.5-2s-2.5.9-2.5 2 1.1 1.8 2.5 2 2.5.9 2.5 2-1.1 2-2.5 2-2.5-.9-2.5-2" />
        </>
      )}
      {name === "clock" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      )}
      {name === "shield" && (
        <>
          <path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {name === "trend-up" && (
        <>
          <path d="m3 17 6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </>
      )}
      {name === "trend-down" && (
        <>
          <path d="m3 7 6 6 4-4 8 8" />
          <path d="M15 17h6v-6" />
        </>
      )}
      {name === "delta" && <path d="M12 4 21 20H3L12 4Z" />}
      {name === "gamma" && <path d="M4 19c4 0 4-14 8-14s4 14 8 14" />}
      {name === "theta" && (
        <>
          <path d="M6 3h12M6 21h12" />
          <path d="M8 3c0 4 4 5 4 9s-4 5-4 9M16 3c0 4-4 5-4 9s4 5 4 9" />
        </>
      )}
      {name === "vega" && (
        <path d="M3 14c2-6 4-6 6 0s4 6 6 0 4-6 6 0" />
      )}
      {name === "rho" && (
        <>
          <path d="M19 5 5 19" />
          <circle cx="7.5" cy="7.5" r="2.5" />
          <circle cx="16.5" cy="16.5" r="2.5" />
        </>
      )}
      {name === "beta" && <path d="M2 12h4l2-7 4 14 2-7h8" />}
      {name === "volatility" && <path d="m13 2-8 12h6l-1 8 8-12h-6l1-8Z" />}
      {name === "question" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.2-1.5 2.5" />
          <path d="M12 17h.01" />
        </>
      )}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "alert" && (
        <>
          <path d="M12 3 2.5 20h19L12 3Z" />
          <path d="M12 9v5M12 17h.01" />
        </>
      )}
      {name === "chart" && (
        <>
          <path d="M4 4v16h16" />
          <path d="m7 15 3-4 3 2 5-6" />
          <circle cx="18" cy="7" r="1" fill="currentColor" stroke="none" />
        </>
      )}
      {name === "spark" && (
        <path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z" />
      )}
      {name === "info" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      )}
      {name === "scale" && (
        <>
          <path d="M12 3v18M5 6h14" />
          <path d="M5 6 2 14h6L5 6ZM19 6l-3 8h6l-3-8Z" />
        </>
      )}
      {name === "contract" && (
        <>
          <path d="M6 3h9l4 4v14H6V3Z" />
          <path d="M14 3v5h5M9 12h6M9 16h6" />
        </>
      )}
      {name === "build" && (
        <>
          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        </>
      )}
      {name === "table" && (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
          <path d="M3.5 9h17M9 9v10.5M14.5 9v10.5" />
        </>
      )}
      {name === "percent" && (
        <>
          <path d="m19 5-14 14" />
          <circle cx="7.5" cy="7.5" r="2.5" />
          <circle cx="16.5" cy="16.5" r="2.5" />
        </>
      )}
      {name === "chevron-down" && <path d="m6 9 6 6 6-6" />}
      {name === "close" && (
        <>
          <path d="M6 6l12 12M18 6 6 18" />
        </>
      )}
      {name === "sun" && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </>
      )}
      {name === "moon" && (
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      )}
      {name === "settings" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -1)" />
        </>
      )}
      {name === "flag-en" && (
        <>
          <rect
            x="2"
            y="5"
            width="20"
            height="14"
            rx="2.5"
            fill="#f8fafc"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M2.6 8.2h18.8M2.6 11.4h18.8M2.6 14.6h18.8M2.6 17.2h18.8"
            stroke="#dc2626"
            strokeWidth="1.7"
          />
          <path
            d="M2.6 6.5h9.2v7.4H2.6z"
            fill="#1d4ed8"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path
            d="M5.2 8.2v3.9M8.8 8.2v3.9M3.6 9.5h7M3.6 11.1h7"
            stroke="#eff6ff"
            strokeWidth="0.8"
          />
        </>
      )}
      {name === "flag-es" && (
        <>
          <rect
            x="2"
            y="5"
            width="20"
            height="14"
            rx="2.5"
            fill="#facc15"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M2.5 5h19v3.5h-19zM2.5 15.5h19v3.5h-19z"
            fill="#dc2626"
          />
          <path
            d="M8 10.2h1.2v4.2H8z"
            fill="#fef3c7"
            stroke="#b45309"
            strokeWidth="0.5"
          />
        </>
      )}
    </svg>
  );
}
