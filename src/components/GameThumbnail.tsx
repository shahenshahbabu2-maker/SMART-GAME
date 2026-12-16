import React, { useState } from 'react';
import { GameDefinition } from '../types/game';

interface GameThumbnailProps {
  game: GameDefinition;
  className?: string;
}

const CartoonSceneSVG: React.FC<{ scene?: string; from: string; to: string; title: string }> = ({
  scene,
  from,
  to,
  title,
}) => {
  const gradId = `g-${(scene || title).replace(/[^a-z0-9]/gi, '')}`;

  const renderArtwork = () => {
    switch (scene) {
      case 'fruit-slice':
        return (
          <g>
            {/* Sunny radial rays */}
            <circle cx="200" cy="150" r="110" fill="#fff" fillOpacity="0.14" />
            {/* Watermelon half */}
            <path d="M90 175 A68 68 0 0 0 215 140 Z" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
            <path d="M98 172 A58 58 0 0 0 207 142 Z" fill="#ef4444" />
            <circle cx="135" cy="175" r="3.5" fill="#1e293b" />
            <circle cx="160" cy="182" r="3.5" fill="#1e293b" />
            <circle cx="182" cy="167" r="3.5" fill="#1e293b" />
            {/* Orange slice */}
            <circle cx="278" cy="112" r="44" fill="#f97316" stroke="#c2410c" strokeWidth="4" />
            <circle cx="278" cy="112" r="35" fill="#fbbf24" />
            <line x1="278" y1="77" x2="278" y2="147" stroke="#f97316" strokeWidth="3" />
            <line x1="243" y1="112" x2="313" y2="112" stroke="#f97316" strokeWidth="3" />
            {/* Slash arc */}
            <path d="M62 215 Q195 130 340 52" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" fill="none" opacity="0.92" />
            <path d="M62 215 Q195 130 340 52" stroke="#fef08a" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Juice droplets */}
            <circle cx="240" cy="195" r="8" fill="#fef08a" />
            <circle cx="310" cy="180" r="6" fill="#ffffff" opacity="0.85" />
          </g>
        );
      case 'endless-runner':
        return (
          <g>
            {/* City skyline silhouettes */}
            <rect x="20" y="110" width="55" height="170" rx="6" fill="#0f172a" fillOpacity="0.22" />
            <rect x="90" y="75" width="70" height="205" rx="6" fill="#0f172a" fillOpacity="0.28" />
            <rect x="255" y="95" width="65" height="185" rx="6" fill="#0f172a" fillOpacity="0.24" />
            <rect x="330" y="65" width="60" height="215" rx="6" fill="#0f172a" fillOpacity="0.2" />
            {/* Rooftop track */}
            <rect x="0" y="220" width="400" height="80" fill="#0f172a" />
            <rect x="0" y="220" width="400" height="10" fill="#38bdf8" />
            {/* Hurdle crate */}
            <rect x="285" y="172" width="44" height="48" rx="8" fill="#f97316" stroke="#fff" strokeWidth="3" />
            {/* Running cartoon hero */}
            <circle cx="155" cy="126" r="24" fill="#fde047" stroke="#0f172a" strokeWidth="4" />
            <rect x="135" y="148" width="38" height="44" rx="14" fill="#ef4444" stroke="#0f172a" strokeWidth="4" />
            <path d="M135 190 L110 218 M168 188 L195 210" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" />
            {/* Speed lines */}
            <line x1="40" y1="130" x2="105" y2="130" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
            <line x1="58" y1="158" x2="112" y2="158" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            {/* Floating gold star */}
            <polygon points="245,88 253,106 272,108 258,121 262,140 245,130 228,140 232,121 218,108 237,106" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
          </g>
        );
      case 'smart-puzzle-master':
        return (
          <g>
            <rect x="85" y="38" width="230" height="224" rx="24" fill="#0f172a" fillOpacity="0.28" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" />
            {/* 3x3 shiny cartoon gems */}
            {[
              { x: 110, y: 62, c: '#ef4444' },
              { x: 175, y: 62, c: '#facc15' },
              { x: 240, y: 62, c: '#38bdf8' },
              { x: 110, y: 126, c: '#38bdf8' },
              { x: 175, y: 126, c: '#10b981' },
              { x: 240, y: 126, c: '#facc15' },
              { x: 110, y: 190, c: '#facc15' },
              { x: 175, y: 190, c: '#ec4899' },
              { x: 240, y: 190, c: '#10b981' },
            ].map((gem, idx) => (
              <g key={idx}>
                <rect x={gem.x} y={gem.y} width="50" height="50" rx="14" fill={gem.c} stroke="#ffffff" strokeWidth="3" />
                <ellipse cx={gem.x + 18} cy={gem.y + 15} rx="10" ry="5" fill="#ffffff" fillOpacity="0.55" />
              </g>
            ))}
          </g>
        );
      case 'ball-bounce':
        return (
          <g>
            {/* Colorful bricks */}
            {[
              { x: 40, y: 45, c: '#ef4444' },
              { x: 122, y: 45, c: '#f97316' },
              { x: 204, y: 45, c: '#facc15' },
              { x: 286, y: 45, c: '#22c55e' },
              { x: 40, y: 82, c: '#38bdf8' },
              { x: 122, y: 82, c: '#6366f1' },
              { x: 204, y: 82, c: '#ec4899' },
              { x: 286, y: 82, c: '#f97316' },
            ].map((b, idx) => (
              <rect key={idx} x={b.x} y={b.y} width="72" height="28" rx="8" fill={b.c} stroke="#ffffff" strokeWidth="2.5" />
            ))}
            {/* Bouncing energy ball & trail */}
            <circle cx="155" cy="195" r="9" fill="#ffffff" fillOpacity="0.3" />
            <circle cx="182" cy="172" r="13" fill="#ffffff" fillOpacity="0.5" />
            <circle cx="212" cy="146" r="20" fill="#fde047" stroke="#ffffff" strokeWidth="4" />
            {/* Spring paddle */}
            <rect x="135" y="242" width="130" height="22" rx="11" fill="#ffffff" stroke="#0f172a" strokeWidth="4" />
            <rect x="155" y="247" width="90" height="6" rx="3" fill="#0ea5e9" />
          </g>
        );
      case 'animal-rescue':
        return (
          <g>
            {/* Fluffy clouds */}
            <ellipse cx="90" cy="70" rx="50" ry="24" fill="#ffffff" fillOpacity="0.85" />
            <ellipse cx="310" cy="65" rx="55" ry="26" fill="#ffffff" fillOpacity="0.85" />
            {/* Parachute */}
            <path d="M140 105 A60 55 0 0 1 260 105 Z" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
            <line x1="150" y1="105" x2="188" y2="152" stroke="#ffffff" strokeWidth="3" />
            <line x1="250" y1="105" x2="212" y2="152" stroke="#ffffff" strokeWidth="3" />
            {/* Cute puppy face */}
            <ellipse cx="176" cy="162" rx="10" ry="18" fill="#78350f" />
            <ellipse cx="224" cy="162" rx="10" ry="18" fill="#78350f" />
            <circle cx="200" cy="165" r="24" fill="#fde68a" stroke="#78350f" strokeWidth="3" />
            <circle cx="191" cy="160" r="4" fill="#0f172a" />
            <circle cx="209" cy="160" r="4" fill="#0f172a" />
            <ellipse cx="200" cy="171" rx="6" ry="4" fill="#0f172a" />
            {/* Trampoline */}
            <rect x="115" y="242" width="170" height="18" rx="9" fill="#10b981" stroke="#ffffff" strokeWidth="4" />
          </g>
        );
      case 'mini-football':
        return (
          <g>
            {/* Pitch stripes */}
            <rect x="0" y="0" width="400" height="300" fill="#16a34a" />
            <rect x="50" y="0" width="50" height="300" fill="#15803d" fillOpacity="0.4" />
            <rect x="150" y="0" width="50" height="300" fill="#15803d" fillOpacity="0.4" />
            <rect x="250" y="0" width="50" height="300" fill="#15803d" fillOpacity="0.4" />
            <rect x="350" y="0" width="50" height="300" fill="#15803d" fillOpacity="0.4" />
            <circle cx="200" cy="150" r="56" fill="none" stroke="#ffffff" strokeWidth="4" strokeOpacity="0.7" />
            <line x1="200" y1="0" x2="200" y2="300" stroke="#ffffff" strokeWidth="4" strokeOpacity="0.7" />
            {/* Goal frame */}
            <rect x="315" y="88" width="60" height="124" rx="8" fill="none" stroke="#ffffff" strokeWidth="6" />
            {/* Soccer ball */}
            <circle cx="195" cy="155" r="36" fill="#ffffff" stroke="#0f172a" strokeWidth="5" />
            <polygon points="195,136 212,149 205,169 185,169 178,149" fill="#0f172a" />
            <circle cx="122" cy="175" r="24" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
          </g>
        );
      case 'sky-flying-adventure':
        return (
          <g>
            {/* Golden ring */}
            <ellipse cx="290" cy="145" rx="22" ry="56" fill="none" stroke="#fde047" strokeWidth="10" />
            {/* Fluffy clouds */}
            <ellipse cx="95" cy="225" rx="68" ry="28" fill="#ffffff" fillOpacity="0.88" />
            <ellipse cx="320" cy="240" rx="72" ry="30" fill="#ffffff" fillOpacity="0.82" />
            {/* Cartoon biplane */}
            <path d="M90 140 L185 128 L205 148 L175 168 L90 156 Z" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
            <rect x="128" y="108" width="54" height="14" rx="7" fill="#facc15" stroke="#0f172a" strokeWidth="3" />
            <circle cx="155" cy="128" r="13" fill="#38bdf8" stroke="#ffffff" strokeWidth="3" />
            <rect x="202" y="124" width="8" height="44" rx="4" fill="#e2e8f0" />
          </g>
        );
      case 'slippery-office-escape':
        return (
          <g>
            {/* Checkered waxed floor */}
            <rect x="0" y="0" width="400" height="300" fill="#334155" />
            <rect x="40" y="40" width="320" height="220" rx="16" fill="#e2e8f0" />
            {/* Office desks */}
            <rect x="75" y="75" width="76" height="44" rx="8" fill="#92400e" stroke="#451a03" strokeWidth="3" />
            <rect x="245" y="170" width="82" height="48" rx="8" fill="#92400e" stroke="#451a03" strokeWidth="3" />
            {/* Golden keycard */}
            <rect x="260" y="80" width="40" height="28" rx="6" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
            {/* Exit elevator */}
            <rect x="315" y="95" width="36" height="60" rx="6" fill="#10b981" stroke="#065f46" strokeWidth="3" />
            {/* Sliding worker character */}
            <path d="M88 205 L165 182" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" strokeDasharray="10 10" />
            <circle cx="178" cy="176" r="24" fill="#0ea5e9" stroke="#ffffff" strokeWidth="4" />
            <circle cx="184" cy="170" r="5" fill="#ffffff" />
          </g>
        );
      case 'impossible-balance-challenge':
        return (
          <g>
            {/* Triangle fulcrum */}
            <polygon points="200,208 164,264 236,264" fill="#f97316" stroke="#ffffff" strokeWidth="4" />
            {/* Tilted beam */}
            <g transform="rotate(-9 200 205)">
              <rect x="75" y="192" width="250" height="18" rx="9" fill="#facc15" stroke="#0f172a" strokeWidth="4" />
              <rect x="172" y="142" width="54" height="50" rx="10" fill="#38bdf8" stroke="#ffffff" strokeWidth="4" />
              <rect x="178" y="94" width="44" height="48" rx="10" fill="#ec4899" stroke="#ffffff" strokeWidth="4" />
              <rect x="184" y="50" width="36" height="44" rx="9" fill="#10b981" stroke="#ffffff" strokeWidth="4" />
            </g>
          </g>
        );
      default:
        return (
          <g>
            <circle cx="200" cy="150" r="95" fill="#ffffff" fillOpacity="0.16" />
            <path
              d="M132 122h136c24 0 44 18 48 42l7 38c3 18-10 34-28 34-12 0-22-7-27-18l-8-16H140l-8 16c-5 11-15 18-27 18-18 0-31-16-28-34l7-38c4-24 24-42 48-42z"
              fill="#ffffff"
            />
            <rect x="122" y="148" width="14" height="42" rx="5" fill="#0f172a" />
            <rect x="108" y="162" width="42" height="14" rx="5" fill="#0f172a" />
            <circle cx="255" cy="156" r="10" fill="#ef4444" />
            <circle cx="275" cy="174" r="10" fill="#0ea5e9" />
            <circle cx="235" cy="174" r="10" fill="#10b981" />
            <circle cx="255" cy="192" r="10" fill="#f59e0b" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full object-cover select-none"
      aria-label={title}
      role="img"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${gradId})`} />
      {renderArtwork()}
    </svg>
  );
};

export const GameThumbnail: React.FC<GameThumbnailProps> = ({ game, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (game.thumbnail && !imgError) {
    return (
      <img
        src={game.thumbnail}
        alt={game.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full ${className}`}>
      <CartoonSceneSVG
        scene={game.svgScene}
        from={game.accentFrom}
        to={game.accentTo}
        title={game.title}
      />
    </div>
  );
};
