type LogoProps = {
  className?: string
  variant?: "default" | "inverse"
}

const Logo = ({ className, variant = "default" }: LogoProps) => {
  const inverse = variant === "inverse"
  const markFill = inverse ? "#FFFFFF" : "#E31B23"
  const markStroke = inverse ? "#dc2626" : "#FFFFFF"
  const titleFill = inverse ? "#FFFFFF" : "#E31B23"
  const subtitleFill = inverse ? "#FFFFFF" : "#1B1F2B"

  return (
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
          fill={markFill}
        />
        <path
          d="M34 18C41 29 47 34 47 41a13 13 0 0 1-26 0c0-7 6-12 13-23Z"
          stroke={markStroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M28 45a8 8 0 0 0 11 4"
          stroke={markStroke}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
      <text
        x="84"
        y="40"
        fill={titleFill}
        fontSize="34"
        fontWeight="700"
        className="font-sans"
      >
        Blood
      </text>
      <text
        x="84"
        y="76"
        fill={subtitleFill}
        fontSize="34"
        fontWeight="700"
        className="font-sans"
      >
        Donation
      </text>
    </svg>
  )
}

export default Logo
