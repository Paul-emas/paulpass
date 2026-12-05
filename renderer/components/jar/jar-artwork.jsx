// Static SVG layers of the glass jar. JarArtwork sits behind the slips;
// JarGlassHighlight is the front reflection drawn over them.

const JAR_BODY_PATH =
  'M72 116 C72 108, 208 108, 208 116 L210 128 C236 138, 244 156, 244 185 L244 286 C244 316, 222 328, 186 328 L94 328 C58 328, 36 316, 36 286 L36 185 C36 156, 44 138, 70 128 Z'
const JAR_LID_PATH =
  'M60 100 C60 84, 220 84, 220 100 C220 106, 206 108, 140 108 C74 108, 60 106, 60 100 Z'

export function JarArtwork({ isLidOpen }) {
  return (
    <svg
      viewBox='0 0 280 350'
      fill='none'
      aria-hidden='true'
      className='w-full h-full pointer-events-none transition-transform duration-state-change group-hover:scale-[1.02] text-light-outline dark:text-dark-primary'
    >
      <defs>
        <linearGradient
          id='jar-glass-body'
          x1='36'
          y1='110'
          x2='244'
          y2='330'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#FFE245' stopOpacity='0.16' />
          <stop offset='50%' stopColor='#FFF7C2' stopOpacity='0.06' />
          <stop offset='100%' stopColor='#FFE245' stopOpacity='0.14' />
        </linearGradient>
        <linearGradient
          id='jar-glass-lid'
          x1='62'
          y1='30'
          x2='218'
          y2='110'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#FFF7C2' stopOpacity='0.32' />
          <stop offset='100%' stopColor='#FFE245' stopOpacity='0.16' />
        </linearGradient>
      </defs>

      {/* Countertop line and contact shadow */}
      <line
        x1='20'
        y1='336'
        x2='260'
        y2='336'
        stroke='currentColor'
        strokeWidth='2'
        strokeOpacity='0.4'
      />
      <ellipse cx='140' cy='336' rx='88' ry='7' fill='#000000' fillOpacity='0.35' />

      {/* Back glass wall */}
      <path
        d={JAR_BODY_PATH}
        fill='url(#jar-glass-body)'
        stroke='currentColor'
        strokeOpacity='0.82'
        strokeWidth='2.6'
      />

      {/* Neck */}
      <rect
        x='68'
        y='106'
        width='144'
        height='14'
        rx='7'
        fill='currentColor'
        fillOpacity='0.14'
        stroke='currentColor'
        strokeOpacity='0.82'
        strokeWidth='2.4'
      />

      {/* Lid: lifts and tilts while open (see .jar-lid in styles.css) */}
      <g className='jar-lid' data-open={isLidOpen}>
        <path
          d={JAR_LID_PATH}
          fill='url(#jar-glass-lid)'
          stroke='currentColor'
          strokeOpacity='0.88'
          strokeWidth='2.6'
        />
        <circle
          cx='140'
          cy='64'
          r='19'
          fill='url(#jar-glass-lid)'
          stroke='currentColor'
          strokeOpacity='0.88'
          strokeWidth='2.6'
        />
        <path
          d='M132 58 C134 53, 141 51, 146 53'
          stroke='#FFFFFF'
          strokeWidth='2.5'
          strokeLinecap='round'
          strokeOpacity='0.75'
        />
      </g>
    </svg>
  )
}

export function JarGlassHighlight() {
  return (
    <svg
      viewBox='0 0 280 350'
      fill='none'
      aria-hidden='true'
      className='absolute inset-0 w-full h-full pointer-events-none'
    >
      <path
        d='M52 172 C52 156, 62 146, 74 142 L74 302 C60 298, 52 288, 52 272 Z'
        fill='#FFFFFF'
        fillOpacity='0.16'
      />
      <path
        d='M218 156 C226 162, 230 172, 230 186 L230 278 C230 290, 224 298, 216 303'
        stroke='#FFFFFF'
        strokeWidth='3'
        strokeLinecap='round'
        strokeOpacity='0.45'
      />
    </svg>
  )
}
