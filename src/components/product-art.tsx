import type { Product } from "@/lib/shop";

export default function ProductArt({ kind }: { kind: Product["art"] }) {
  return (
    <svg
      viewBox="0 0 260 190"
      fill="none"
      aria-hidden="true"
      className={`product-illustration illustration-${kind}`}
    >
      <ellipse
        cx="130"
        cy="164"
        rx="68"
        ry="9"
        fill="currentColor"
        opacity=".09"
      />
      {kind === "headphones" && (
        <>
          <path
            d="M66 108V85a64 64 0 01128 0v23"
            stroke="#292d40"
            strokeWidth="19"
            strokeLinecap="round"
          />
          <path
            d="M67 85a63 63 0 01126 0"
            stroke="#55576a"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <rect
            x="51"
            y="88"
            width="39"
            height="67"
            rx="19"
            fill="#292d40"
            transform="rotate(-9 51 88)"
          />
          <rect
            x="171"
            y="82"
            width="39"
            height="67"
            rx="19"
            fill="#292d40"
            transform="rotate(9 171 82)"
          />
          <path
            d="M71 106v30M190 106v30"
            stroke="#7f8091"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "earbuds" && (
        <>
          <rect
            x="69"
            y="88"
            width="122"
            height="69"
            rx="30"
            fill="#f9fbfa"
            stroke="#b8c9c0"
            strokeWidth="2"
          />
          <path d="M70 111h120" stroke="#c4d3ca" strokeWidth="2" />
          <circle cx="130" cy="138" r="3" fill="#6b9c82" />
          <path
            d="M100 54v31M161 54v31"
            stroke="#f9fbfa"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <ellipse
            cx="94"
            cy="49"
            rx="16"
            ry="20"
            fill="#f9fbfa"
            stroke="#b8c9c0"
            strokeWidth="2"
          />
          <ellipse
            cx="167"
            cy="49"
            rx="16"
            ry="20"
            fill="#f9fbfa"
            stroke="#b8c9c0"
            strokeWidth="2"
          />
          <path
            d="M88 44v10M173 44v10"
            stroke="#596c63"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "speaker" && (
        <>
          <rect x="81" y="30" width="98" height="131" rx="30" fill="#607b97" />
          <rect x="89" y="38" width="82" height="116" rx="25" fill="#7692ad" />
          {Array.from({ length: 9 }, (_, row) =>
            Array.from({ length: 7 }, (_, column) => (
              <circle
                key={`${row}-${column}`}
                cx={105 + column * 8}
                cy={58 + row * 10}
                r="1.7"
                fill="#344d66"
                opacity=".65"
              />
            )),
          )}
          <path
            d="M121 28h18"
            stroke="#d2e4f5"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "keyboard" && (
        <g transform="rotate(-9 130 100)">
          <rect
            x="31"
            y="62"
            width="198"
            height="91"
            rx="13"
            fill="#d5cec5"
            stroke="#a69c91"
            strokeWidth="2"
          />
          {Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 11 }, (_, column) => (
              <rect
                key={`${row}-${column}`}
                x={42 + column * 16.5}
                y={73 + row * 17}
                width="13"
                height="13"
                rx="3"
                fill={column === 0 && row === 0 ? "#c77c58" : "#f8f5ef"}
                stroke="#bfb5ab"
              />
            )),
          )}
          <rect
            x="92"
            y="124"
            width="66"
            height="13"
            rx="3"
            fill="#f8f5ef"
            stroke="#bfb5ab"
          />
        </g>
      )}
      {kind === "hub" && (
        <g transform="rotate(-12 130 100)">
          <path
            d="M169 91h30c33 0 35-43 6-43h-12"
            stroke="#535e70"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="181" y="43" width="16" height="10" rx="3" fill="#25354a" />
          <rect
            x="52"
            y="78"
            width="133"
            height="61"
            rx="12"
            fill="#aab7c6"
            stroke="#7c8a9d"
            strokeWidth="2"
          />
          <path
            d="M65 90h106"
            stroke="#dbe3ec"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect x="72" y="118" width="22" height="7" rx="2" fill="#3d4c60" />
          <rect x="106" y="118" width="22" height="7" rx="2" fill="#3d4c60" />
          <rect x="141" y="118" width="17" height="7" rx="3.5" fill="#3d4c60" />
        </g>
      )}
      {kind === "lamp" && (
        <>
          <ellipse cx="137" cy="155" rx="49" ry="9" fill="#376f5e" />
          <path
            d="M138 151V89l-24-34"
            stroke="#376f5e"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M88 34c15-14 32-6 43 7l16 21-61 34-9-23c-7-19-3-28 11-39z"
            fill="#4d8e77"
          />
          <ellipse
            cx="116"
            cy="79"
            rx="35"
            ry="9"
            transform="rotate(-29 116 79)"
            fill="#d6e9b9"
          />
          <path
            d="M102 91l-9 23m32-29l6 24"
            stroke="#f7f7d0"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".8"
          />
        </>
      )}
    </svg>
  );
}
