type LogoProps = {
  className?: string
}

const Logo = ({ className }: LogoProps) => (
  <svg
    viewBox="0 0 256 88"
    role="img"
    aria-label="Blood Donation"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <g transform="translate(4 12)">
      <path
        d="M34 60C10 44 4 28 14 15C22 5 32 8 34 19C36 8 46 5 54 15C64 28 58 44 34 60Z"
        fill="#E31B23"
      />
      <path
        d="M34 18C41 29 47 34 47 41a13 13 0 0 1-26 0c0-7 6-12 13-23Z"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M28 45a8 8 0 0 0 11 4"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </g>
    <text
      x="84"
      y="40"
      fill="#E31B23"
      fontSize="34"
      fontWeight="700"
      className="font-sans"
    >
      Blood
    </text>
    <text
      x="84"
      y="76"
      fill="#1B1F2B"
      fontSize="34"
      fontWeight="700"
      className="font-sans"
    >
      Donation
    </text>
  </svg>
)

export default Logo
