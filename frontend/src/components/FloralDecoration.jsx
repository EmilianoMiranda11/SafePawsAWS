import './FloralDecoration.css';

export default function FloralDecoration({ compact = false }) {
  const className = compact
    ? 'sp-floral-decoration sp-floral-decoration--compact'
    : 'sp-floral-decoration';

  return (
    <div className={className} aria-hidden="true">
      <span className="sp-floral-corner" />

      <svg className="sp-floral-side sp-floral-side-left" viewBox="0 0 110 220" fill="none">
        <path
          d="M18 195C14 140 28 84 68 38"
          stroke="#6B8E78"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M22 152C4 142 -2 124 6 110C22 112 32 128 22 152Z" fill="#6B8E78" fillOpacity="0.28" />
        <path d="M32 112C16 98 16 78 28 66C42 74 46 94 32 112Z" fill="#6B8E78" fillOpacity="0.38" />
        <path d="M38 130C56 120 72 126 76 140C62 150 46 144 38 130Z" fill="#6B8E78" fillOpacity="0.22" />
        <path d="M78 26C74 22 67 22 63 26C59 30 59 37 63 41L78 55L93 41C97 37 97 30 93 26C89 22 82 22 78 26Z" fill="#D97D54" fillOpacity="0.72" />
        <circle cx="23" cy="85" r="4" fill="#D97D54" fillOpacity="0.55" />
        <circle cx="17" cy="78" r="3" fill="#D97D54" fillOpacity="0.45" />
        <circle cx="29" cy="78" r="3" fill="#D97D54" fillOpacity="0.45" />
      </svg>

      <svg className="sp-floral-side sp-floral-side-right" viewBox="0 0 110 220" fill="none">
        <path
          d="M92 195C96 140 82 84 42 38"
          stroke="#6B8E78"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M88 152C106 142 112 124 104 110C88 112 78 128 88 152Z" fill="#6B8E78" fillOpacity="0.28" />
        <path d="M78 112C94 98 94 78 82 66C68 74 64 94 78 112Z" fill="#6B8E78" fillOpacity="0.38" />
        <path d="M72 130C54 120 38 126 34 140C48 150 64 144 72 130Z" fill="#6B8E78" fillOpacity="0.22" />
        <circle cx="32" cy="34" r="7" fill="#D97D54" fillOpacity="0.55" />
        <circle cx="22" cy="48" r="3.5" fill="#D97D54" fillOpacity="0.55" />
        <circle cx="42" cy="48" r="3.5" fill="#D97D54" fillOpacity="0.55" />
        <circle cx="32" cy="44" r="3.5" fill="#6B8E78" fillOpacity="0.72" />
        <circle cx="20" cy="84" r="4" fill="#D97D54" fillOpacity="0.45" />
        <circle cx="14" cy="77" r="3" fill="#D97D54" fillOpacity="0.4" />
        <circle cx="26" cy="77" r="3" fill="#D97D54" fillOpacity="0.4" />
      </svg>
    </div>
  );
}
