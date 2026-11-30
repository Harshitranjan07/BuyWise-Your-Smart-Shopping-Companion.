import { motion, useReducedMotion } from 'framer-motion';

interface BuyWiseLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function BuyWiseLogo({ size = 'md', showWordmark = true }: BuyWiseLogoProps) {
  const prefersReduced = useReducedMotion();
  const dims = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-9 w-9' : 'h-7 w-7';
  const textClass =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-[15px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none [perspective:600px]">
      <motion.span
        whileHover={prefersReduced ? undefined : { rotateY: 18, rotateX: -10, scale: 1.04 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        className={`inline-flex shrink-0 items-center justify-center [transform-style:preserve-3d] ${dims}`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          {/* Base prism plate */}
          <rect
            x="2"
            y="2"
            width="32"
            height="32"
            rx="8"
            className="fill-[#09090B] dark:fill-[#111318] stroke-[#1E293B]"
            strokeWidth="1.25"
          />
          {/* Blue comparison tag */}
          <path
            d="M9.5 11.5C9.5 10.3954 10.3954 9.5 11.5 9.5H20.4C21.05 9.5 21.66 9.815 22.035 10.345L26.6 16.84C27.08 17.52 27.08 18.42 26.6 19.1L22.035 25.595C21.66 26.125 21.05 26.44 20.4 26.44H11.5C10.3954 26.44 9.5 25.5446 9.5 24.44V11.5Z"
            fill="#2563EB"
          />
          {/* Violet inner prism */}
          <path
            d="M12.5 13.5H18.9L22.8 17.97L18.9 22.44H12.5V13.5Z"
            fill="#7C3AED"
          />
          {/* Mint verified best-price dot */}
          <circle cx="21.5" cy="17.97" r="2.15" fill="#10B981" />
        </svg>
      </motion.span>

      {showWordmark && (
        <span className={`font-semibold tracking-tight text-ink-primary ${textClass}`}>
          Buy<span className="text-brand-primary">Wise</span>
        </span>
      )}
    </span>
  );
}
