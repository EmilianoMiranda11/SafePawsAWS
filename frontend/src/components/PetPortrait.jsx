export default function PetPortrait({ species }) {
  const isCat = /gato|felin/i.test(species || '');
  const coat = isCat ? '#84918A' : '#C99A73';
  const outline = '#26332B';

  return (
    <svg
      viewBox="0 0 280 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="232" cy="42" r="28" fill="#6B8E78" fillOpacity="0.14" />
      <circle cx="46" cy="162" r="34" fill="#D97D54" fillOpacity="0.12" />
      <path
        d="M36 62C48 48 66 46 76 56C66 68 48 70 36 62Z"
        fill="#6B8E78"
        fillOpacity="0.28"
      />
      <path
        d="M214 152C226 138 244 136 254 146C244 158 226 160 214 152Z"
        fill="#6B8E78"
        fillOpacity="0.28"
      />

      {isCat ? (
        <g transform="translate(65 22)">
          <path
            d="M32 178C32 134 50 112 75 112C100 112 118 134 118 178H32Z"
            fill={coat}
            stroke={outline}
            strokeWidth="2.5"
          />
          <ellipse cx="75" cy="154" rx="22" ry="24" fill="#FBF9F5" />
          <path
            d="M38 74L32 32L66 52ZM112 74L118 32L84 52Z"
            fill={coat}
            stroke={outline}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M41 66L38 42L58 54ZM109 66L112 42L92 54Z" fill="#BDCBC2" />
          <ellipse
            cx="75"
            cy="84"
            rx="44"
            ry="38"
            fill={coat}
            stroke={outline}
            strokeWidth="2.5"
          />
          <circle cx="58" cy="82" r="5" fill={outline} />
          <circle cx="92" cy="82" r="5" fill={outline} />
          <circle cx="56.5" cy="80.5" r="1.8" fill="white" />
          <circle cx="90.5" cy="80.5" r="1.8" fill="white" />
          <ellipse cx="48" cy="92" rx="6" ry="3.5" fill="#D97D54" fillOpacity="0.4" />
          <ellipse cx="102" cy="92" rx="6" ry="3.5" fill="#D97D54" fillOpacity="0.4" />
          <path d="M71 91H79L75 96Z" fill="#D97D54" />
          <path
            d="M68 99C71 103 74 102 75 97C76 102 79 103 82 99"
            stroke={outline}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M36 86L20 82M36 93L20 95M114 86L130 82M114 93L130 95"
            stroke={outline}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g transform="translate(65 20)">
          <path
            d="M30 180C32 132 50 112 75 112C100 112 118 132 120 180H30Z"
            fill={coat}
            stroke={outline}
            strokeWidth="2.5"
          />
          <path
            d="M54 122C68 122 96 122 96 154C96 172 86 180 75 180C64 180 54 172 54 154Z"
            fill="#FBF9F5"
          />
          <path
            d="M48 116C64 126 86 126 102 116"
            stroke="#6B8E78"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect
            x="34"
            y="34"
            width="82"
            height="82"
            rx="38"
            fill={coat}
            stroke={outline}
            strokeWidth="2.5"
          />
          <path
            d="M38 50C22 56 16 82 24 98C30 108 42 100 42 84ZM112 50C128 56 134 82 126 98C120 108 108 100 108 84Z"
            fill="#A46D4D"
            stroke={outline}
            strokeWidth="2.5"
          />
          <ellipse cx="75" cy="90" rx="22" ry="18" fill="#FBF9F5" />
          <circle cx="57" cy="70" r="5" fill={outline} />
          <circle cx="93" cy="70" r="5" fill={outline} />
          <circle cx="55.5" cy="68.5" r="1.8" fill="white" />
          <circle cx="91.5" cy="68.5" r="1.8" fill="white" />
          <ellipse cx="48" cy="80" rx="6" ry="3.5" fill="#D97D54" fillOpacity="0.38" />
          <ellipse cx="102" cy="80" rx="6" ry="3.5" fill="#D97D54" fillOpacity="0.38" />
          <ellipse cx="75" cy="83" rx="6.5" ry="5" fill={outline} />
          <path
            d="M67 94C70 99 74 98 75 92C76 98 80 99 83 94"
            stroke={outline}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}