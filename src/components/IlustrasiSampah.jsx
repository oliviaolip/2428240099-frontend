export default function IlustrasiSampah({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 240"
      role="img"
      aria-label="Ilustrasi tempat sampah dan daun"
    >
      <ellipse cx="180" cy="214" rx="148" ry="16" fill="#cfe9d8" />

      {/* tong hijau */}
      <g>
        <rect x="68" y="122" width="72" height="86" rx="10" fill="#2f9e63" />
        <rect x="62" y="110" width="84" height="14" rx="7" fill="#22804f" />
        <rect x="93" y="100" width="22" height="10" rx="5" fill="#22804f" />
        <path
          d="M87 140v48M104 140v48M121 140v48"
          stroke="#d7f2e2"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* tong biru */}
      <g>
        <rect x="150" y="100" width="76" height="108" rx="10" fill="#3f7fd6" />
        <rect x="144" y="88" width="88" height="14" rx="7" fill="#2d63ae" />
        <rect x="176" y="78" width="24" height="10" rx="5" fill="#2d63ae" />
        <path
          d="M168 120v58M188 120v58M208 120v58"
          stroke="#e3eefc"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* tong kuning */}
      <g>
        <rect x="238" y="134" width="62" height="74" rx="10" fill="#e8b23a" />
        <rect x="232" y="122" width="74" height="13" rx="6.5" fill="#c9942a" />
        <rect x="257" y="112" width="24" height="10" rx="5" fill="#c9942a" />
        <path
          d="M255 150v40M269 150v40M283 150v40"
          stroke="#fdf3d7"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* daun */}
      <path d="M48 94c0-24 20-44 44-44 0 24-20 44-44 44z" fill="#7cc79b" />
      <path d="M300 58c22 6 38 24 40 46-22-2-40-18-40-46z" fill="#9ad9b3" />
      <path d="M312 104c0 10-8 18-18 18 0-10 8-18 18-18z" fill="#5fb884" />
    </svg>
  )
}
