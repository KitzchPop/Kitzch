import React from 'react';
import { FairyProfile, WingColorId } from '../types';

export const WING_PALETTES: Record<
  WingColorId,
  { label: string; fill: string; stroke: string; sparkle: string }
> = {
  ice: {
    label: 'Frost Ice',
    fill: '#bae6fd',
    stroke: '#0284c7',
    sparkle: '#e0f2fe',
  },
  peppermint: {
    label: 'Peppermint',
    fill: '#fecdd3',
    stroke: '#e11d48',
    sparkle: '#fff1f2',
  },
  gold: {
    label: 'Tinsel Gold',
    fill: '#fef08a',
    stroke: '#ca8a04',
    sparkle: '#fef9c3',
  },
  emerald: {
    label: 'Holly Mint',
    fill: '#bbf7d0',
    stroke: '#16a34a',
    sparkle: '#dcfce7',
  },
  bubblegum: {
    label: 'Fairy Pink',
    fill: '#fbcfe8',
    stroke: '#db2777',
    sparkle: '#fdf2f8',
  },
};

interface FairyPreviewSvgProps {
  profile: FairyProfile;
  size?: number;
  className?: string;
}

export const FairyPreviewSvg: React.FC<FairyPreviewSvgProps> = ({
  profile,
  size = 150,
  className = '',
}) => {
  const isCosmo = profile.character === 'cosmo';
  const wing = WING_PALETTES[profile.wingColor] || WING_PALETTES.ice;
  const hairFill = isCosmo ? '#4ade80' : '#ff4d94';
  const hairShade = isCosmo ? '#16a34a' : '#db2777';
  const eyeColor = isCosmo ? '#22c55e' : '#ec4899';
  const shirtFill = isCosmo ? '#ffffff' : '#fde047';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      className={className}
      aria-label={`${profile.character === 'cosmo' ? 'Cosmo' : 'Wanda'} customized Christmas fairy`}
    >
      {/* Twinkling background stars */}
      <path d="M22 36 L25 43 L32 46 L25 49 L22 56 L19 49 L12 46 L19 43 Z" fill="#fde047" stroke="#1e1b2e" strokeWidth="1.5" />
      <path d="M154 28 L156 33 L161 35 L156 37 L154 42 L152 37 L147 35 L152 33 Z" fill="#fef08a" stroke="#1e1b2e" strokeWidth="1.3" />

      {/* Fairy Wings */}
      <g>
        <ellipse
          cx="52"
          cy="94"
          rx="24"
          ry="15"
          transform="rotate(-24 52 94)"
          fill={wing.fill}
          stroke="#1e1b2e"
          strokeWidth="3"
        />
        <ellipse
          cx="54"
          cy="112"
          rx="18"
          ry="11"
          transform="rotate(14 54 112)"
          fill={wing.sparkle}
          stroke="#1e1b2e"
          strokeWidth="2.8"
        />
        <ellipse
          cx="126"
          cy="94"
          rx="24"
          ry="15"
          transform="rotate(24 126 94)"
          fill={wing.fill}
          stroke="#1e1b2e"
          strokeWidth="3"
        />
        <ellipse
          cx="124"
          cy="112"
          rx="18"
          ry="11"
          transform="rotate(-14 124 112)"
          fill={wing.sparkle}
          stroke="#1e1b2e"
          strokeWidth="2.8"
        />
      </g>

      {/* Body & Outfit */}
      <path
        d="M72 110 L108 110 L114 146 L66 146 Z"
        fill={shirtFill}
        stroke="#1e1b2e"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Pants */}
      <path
        d="M69 146 L111 146 L108 164 L93 164 L90 153 L87 164 L72 164 Z"
        fill="#1e1b2e"
      />

      {/* Tie (Cosmo) or Necklace/Detail (Wanda) */}
      {isCosmo ? (
        <path
          d="M86 113 L94 113 L96 135 L90 142 L84 135 Z"
          fill="#22c55e"
          stroke="#1e1b2e"
          strokeWidth="2.4"
        />
      ) : (
        <circle cx="90" cy="124" r="5" fill="#ff4d94" stroke="#1e1b2e" strokeWidth="2.2" />
      )}

      {/* Festive Scarf */}
      <path
        d="M68 107 Q90 119 112 107 L115 117 Q90 128 65 117 Z"
        fill={profile.scarfColor}
        stroke="#1e1b2e"
        strokeWidth="3"
      />
      <path
        d="M97 115 L112 132 L101 137 L90 119 Z"
        fill={profile.scarfColor}
        stroke="#1e1b2e"
        strokeWidth="2.8"
      />

      {/* Wand Arm + Wand */}
      <path
        d="M111 116 L138 98"
        stroke="#fdd6b5"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M111 116 L138 98"
        stroke="#1e1b2e"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line x1="136" y1="99" x2="152" y2="66" stroke="#1e1b2e" strokeWidth="5.5" strokeLinecap="round" />
      <line x1="136" y1="99" x2="152" y2="66" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />

      {/* Wand Tip Style */}
      {profile.wand === 'star' && (
        <polygon
          points="153,51 157,61 168,61 159,68 162,78 153,72 144,78 147,68 138,61 149,61"
          fill="#facc15"
          stroke="#1e1b2e"
          strokeWidth="2.5"
        />
      )}
      {profile.wand === 'snowflake' && (
        <g transform="translate(153 64)">
          <circle r="11" fill="#bae6fd" stroke="#1e1b2e" strokeWidth="2.4" />
          <path d="M0 -8 L0 8 M-8 0 L8 0 M-5.5 -5.5 L5.5 5.5 M-5.5 5.5 L5.5 -5.5" stroke="#0284c7" strokeWidth="2.2" />
        </g>
      )}
      {profile.wand === 'tree' && (
        <g>
          <polygon points="153,48 165,71 141,71" fill="#22c55e" stroke="#1e1b2e" strokeWidth="2.5" />
          <circle cx="153" cy="48" r="3.5" fill="#facc15" stroke="#1e1b2e" strokeWidth="1.5" />
          <circle cx="150" cy="63" r="2" fill="#ef4444" />
          <circle cx="157" cy="65" r="2" fill="#f472b6" />
        </g>
      )}
      {profile.wand === 'candy' && (
        <g transform="translate(153 64)">
          <circle r="10.5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.5" />
          <path d="M-7 -4 L4 7 M-3 -8 L8 3 M-8 3 L3 -8" stroke="#e11d48" strokeWidth="3" />
        </g>
      )}

      {/* Head */}
      <ellipse cx="90" cy="84" rx="28" ry="26" fill="#fdd6b5" stroke="#1e1b2e" strokeWidth="3.2" />

      {/* Wanda pearl earrings */}
      {!isCosmo && (
        <>
          <circle cx="62" cy="92" r="4.5" fill="#fef08a" stroke="#1e1b2e" strokeWidth="2" />
          <circle cx="118" cy="92" r="4.5" fill="#fef08a" stroke="#1e1b2e" strokeWidth="2" />
        </>
      )}

      {/* Hair (Cosmo swoop vs Wanda iconic curls) */}
      {isCosmo ? (
        <path
          d="M60 80 C56 54, 80 42, 108 50 C124 55, 122 76, 114 82 C104 68, 86 64, 72 78 C67 83, 62 84, 60 80 Z"
          fill={hairFill}
          stroke="#1e1b2e"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <path
            d="M58 84 C50 62, 64 42, 92 43 C118 44, 127 64, 118 85 C113 70, 102 64, 90 64 C76 64, 66 72, 58 84 Z"
            fill={hairFill}
            stroke="#1e1b2e"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Wanda signature front hair swirl */}
          <path
            d="M78 46 C92 34, 118 42, 114 60 C110 68, 96 66, 94 58"
            fill={hairShade}
            stroke="#1e1b2e"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Expressive Cartoon Eyes */}
      <ellipse cx="80" cy="83" rx="7.5" ry="9" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.6" />
      <ellipse cx="98" cy="83" rx="7.5" ry="9" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.6" />
      <circle cx="81.5" cy="83" r="4.4" fill={eyeColor} />
      <circle cx="99.5" cy="83" r="4.4" fill={eyeColor} />
      <circle cx="82.5" cy="83" r="2.2" fill="#1e1b2e" />
      <circle cx="100.5" cy="83" r="2.2" fill="#1e1b2e" />
      <circle cx="80.5" cy="80.5" r="1.4" fill="#ffffff" />
      <circle cx="98.5" cy="80.5" r="1.4" fill="#ffffff" />
      {!isCosmo && (
        <>
          <line x1="72" y1="76" x2="67" y2="73" stroke="#1e1b2e" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="106" y1="76" x2="111" y2="73" stroke="#1e1b2e" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {/* Cheerful Smile */}
      <path
        d="M78 96 Q90 105 102 96"
        fill="none"
        stroke="#1e1b2e"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Hat / Crown Selection */}
      {profile.hat === 'crown' && (
        <polygon
          points="77,42 81,28 90,37 99,28 103,42"
          fill="#facc15"
          stroke="#1e1b2e"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {profile.hat === 'santa' && (
        <g>
          <path
            d="M66 54 C70 28, 102 22, 118 46 L110 56 Z"
            fill="#e11d48"
            stroke="#1e1b2e"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="64" y="48" width="50" height="10" rx="5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.6" />
          <circle cx="120" cy="46" r="7" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.5" />
        </g>
      )}
      {profile.hat === 'antlers' && (
        <g stroke="#1e1b2e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M74 52 L64 28 M69 39 L58 35 M72 34 L77 24" stroke="#78350f" strokeWidth="5.5" />
          <path d="M106 52 L116 28 M111 39 L122 35 M108 34 L103 24" stroke="#78350f" strokeWidth="5.5" />
          <polygon points="82,45 86,34 90,41 94,34 98,45" fill="#facc15" stroke="#1e1b2e" strokeWidth="2.2" />
        </g>
      )}
      {profile.hat === 'elf' && (
        <g>
          <path
            d="M66 53 L88 22 L114 53 Z"
            fill="#16a34a"
            stroke="#1e1b2e"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="64,53 76,45 88,54 100,45 116,53" fill="#e11d48" stroke="#1e1b2e" strokeWidth="2.4" />
          <circle cx="88" cy="21" r="5.5" fill="#facc15" stroke="#1e1b2e" strokeWidth="2.3" />
        </g>
      )}
    </svg>
  );
};

export const CosmoWandaHeroSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 280 185"
    className={className}
    aria-label="Cosmo and Wanda Fairly Christmas Duo"
  >
    {/* Background magic burst */}
    <path
      d="M145 12 L166 52 L212 36 L195 78 L244 92 L198 118 L224 156 L170 144 L154 178 L128 144 L76 164 L96 122 L48 106 L94 82 L68 42 L120 56 Z"
      fill="#fef08a"
      opacity="0.38"
    />
    {/* Wanda (Pink) on Left */}
    <g transform="translate(8, 12) rotate(-7 70 85)">
      <ellipse cx="42" cy="86" rx="18" ry="11" transform="rotate(-25 42 86)" fill="#e0f2fe" stroke="#1e1b2e" strokeWidth="2.6" />
      <ellipse cx="96" cy="86" rx="18" ry="11" transform="rotate(25 96 86)" fill="#e0f2fe" stroke="#1e1b2e" strokeWidth="2.6" />
      <path d="M55 96 L83 96 L87 125 L51 125 Z" fill="#fde047" stroke="#1e1b2e" strokeWidth="2.8" />
      <path d="M52 94 Q69 104 86 94 L88 102 Q69 112 50 102 Z" fill="#16a34a" stroke="#1e1b2e" strokeWidth="2.4" />
      <circle cx="69" cy="70" r="22" fill="#fdd6b5" stroke="#1e1b2e" strokeWidth="2.8" />
      <path d="M44 72 C38 52, 52 38, 72 39 C92 40, 98 55, 92 73 C86 62, 76 58, 68 58 C57 58, 50 64, 44 72 Z" fill="#ff4d94" stroke="#1e1b2e" strokeWidth="2.8" />
      <circle cx="61" cy="70" r="5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.2" />
      <circle cx="75" cy="70" r="5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.2" />
      <circle cx="62" cy="70" r="2.4" fill="#db2777" />
      <circle cx="76" cy="70" r="2.4" fill="#db2777" />
      <path d="M61 81 Q69 88 77 81" fill="none" stroke="#1e1b2e" strokeWidth="2.4" strokeLinecap="round" />
      {/* Santa Hat */}
      <path d="M50 45 C54 24, 82 20, 94 39 L86 47 Z" fill="#e11d48" stroke="#1e1b2e" strokeWidth="2.5" />
      <rect x="48" y="42" width="40" height="8" rx="4" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.2" />
      <circle cx="95" cy="39" r="5.5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.2" />
      {/* Wand */}
      <line x1="88" y1="104" x2="112" y2="74" stroke="#1e1b2e" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="88" y1="104" x2="112" y2="74" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
      <polygon points="113,62 116,70 124,70 118,75 120,83 113,78 106,83 108,75 102,70 110,70" fill="#facc15" stroke="#1e1b2e" strokeWidth="2.2" />
    </g>

    {/* Cosmo (Green) on Right */}
    <g transform="translate(128, 22) rotate(7 70 85)">
      <ellipse cx="42" cy="86" rx="18" ry="11" transform="rotate(-25 42 86)" fill="#e0f2fe" stroke="#1e1b2e" strokeWidth="2.6" />
      <ellipse cx="96" cy="86" rx="18" ry="11" transform="rotate(25 96 86)" fill="#e0f2fe" stroke="#1e1b2e" strokeWidth="2.6" />
      <path d="M55 96 L83 96 L87 125 L51 125 Z" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.8" />
      <path d="M66 98 L72 98 L74 116 L69 122 L64 116 Z" fill="#22c55e" stroke="#1e1b2e" strokeWidth="2" />
      <path d="M52 94 Q69 104 86 94 L88 102 Q69 112 50 102 Z" fill="#e11d48" stroke="#1e1b2e" strokeWidth="2.4" />
      <circle cx="69" cy="70" r="22" fill="#fdd6b5" stroke="#1e1b2e" strokeWidth="2.8" />
      <path d="M46 68 C43 46, 62 36, 84 44 C96 48, 96 64, 89 69 C80 58, 67 56, 56 67 Z" fill="#4ade80" stroke="#1e1b2e" strokeWidth="2.8" />
      <circle cx="61" cy="70" r="5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.2" />
      <circle cx="75" cy="70" r="5" fill="#ffffff" stroke="#1e1b2e" strokeWidth="2.2" />
      <circle cx="62" cy="70" r="2.4" fill="#16a34a" />
      <circle cx="76" cy="70" r="2.4" fill="#16a34a" />
      <path d="M60 81 Q69 89 78 81" fill="none" stroke="#1e1b2e" strokeWidth="2.4" strokeLinecap="round" />
      {/* Elf Hat */}
      <path d="M49 46 L68 20 L89 46 Z" fill="#16a34a" stroke="#1e1b2e" strokeWidth="2.5" />
      <circle cx="68" cy="19" r="5" fill="#facc15" stroke="#1e1b2e" strokeWidth="2.2" />
      {/* Wand */}
      <line x1="48" y1="104" x2="26" y2="74" stroke="#1e1b2e" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="48" y1="104" x2="26" y2="74" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
      <polygon points="25,62 28,70 36,70 30,75 32,83 25,78 18,83 20,75 14,70 22,70" fill="#facc15" stroke="#1e1b2e" strokeWidth="2.2" />
    </g>

    {/* Sparkle Stars */}
    <polygon points="145,28 148,36 156,36 150,41 152,49 145,44 138,49 140,41 134,36 142,36" fill="#facc15" stroke="#1e1b2e" strokeWidth="2" />
    <polygon points="252,126 254,132 260,132 255,136 257,142 252,138 247,142 249,136 244,132 250,132" fill="#facc15" stroke="#1e1b2e" strokeWidth="1.8" />
  </svg>
);
