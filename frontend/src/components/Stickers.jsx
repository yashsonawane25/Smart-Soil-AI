import React from 'react';

// SoilMonsterSticker is a cute blob monster with a green sprout on its head
export function SoilMonsterSticker({ className = "", size = 120 }) {
  return (
    <div className={`sticker-float pointer-events-none select-none drop-shadow-md ${className}`}>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Sticker White Contour Outline */}
        <path 
          d="M 60 12 
             C 32 12, 12 32, 12 60 
             C 12 88, 32 108, 60 108 
             C 88 108, 108 88, 108 60 
             C 108 32, 88 12, 60 12 Z" 
          fill="#FFFFFF" 
          stroke="#FFFFFF" 
          strokeWidth="10" 
          strokeLinejoin="round" 
        />
        
        {/* Monster Main Body */}
        <path 
          d="M 60 20 
             C 38 20, 22 36, 22 60 
             C 22 84, 38 100, 60 100 
             C 82 100, 98 84, 98 60 
             C 98 36, 82 20, 60 20 Z" 
          fill="#fa7faa" 
          stroke="#150f23" 
          strokeWidth="4" 
          strokeLinejoin="round" 
        />
        
        {/* Sprout on head */}
        {/* Stem */}
        <path d="M 60 20 Q 63 10, 60 6" stroke="#150f23" strokeWidth="4" strokeLinecap="round" />
        {/* Left Leaf */}
        <path d="M 60 8 C 55 8, 48 2, 60 0 C 65 2, 65 8, 60 8 Z" fill="#c2ef4e" stroke="#150f23" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Right Leaf */}
        <path d="M 60 8 C 65 8, 72 2, 60 0 C 55 2, 55 8, 60 8 Z" fill="#c2ef4e" stroke="#150f23" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Large Cartoon Eyes */}
        {/* Left Eye */}
        <circle cx="46" cy="50" r="11" fill="#FFFFFF" stroke="#150f23" strokeWidth="3" />
        <circle cx="46" cy="50" r="4.5" fill="#150f23" />
        <circle cx="43" cy="47" r="1.5" fill="#FFFFFF" /> {/* reflection */}
        
        {/* Right Eye */}
        <circle cx="74" cy="50" r="11" fill="#FFFFFF" stroke="#150f23" strokeWidth="3" />
        <circle cx="74" cy="50" r="4.5" fill="#150f23" />
        <circle cx="71" cy="47" r="1.5" fill="#FFFFFF" /> {/* reflection */}
        
        {/* Cute Pink Cheeks */}
        <ellipse cx="34" cy="62" rx="4" ry="2" fill="#fa7faa" opacity="0.8" />
        <ellipse cx="86" cy="62" rx="4" ry="2" fill="#fa7faa" opacity="0.8" />

        {/* Smile mouth */}
        <path d="M 54 68 Q 60 75, 66 68" stroke="#150f23" strokeWidth="3.5" strokeLinecap="round" />
        
        {/* Little cute feet */}
        <path d="M 42 98 C 42 105, 52 105, 52 98 Z" fill="#6a5fc1" stroke="#150f23" strokeWidth="3" />
        <path d="M 68 98 C 68 105, 78 105, 78 98 Z" fill="#6a5fc1" stroke="#150f23" strokeWidth="3" />
      </svg>
    </div>
  );
}

// SproutAstronautSticker is a cute astronaut helmet sticker with a leaf inside the visor
export function SproutAstronautSticker({ className = "", size = 120 }) {
  return (
    <div className={`sticker-float pointer-events-none select-none drop-shadow-md ${className}`} style={{ animationDelay: '1.8s' }}>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Sticker White Contour Outline */}
        <circle cx="60" cy="60" r="46" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="8" />
        
        {/* Helmet Outer Shell */}
        <circle cx="60" cy="60" r="40" fill="#6a5fc1" stroke="#150f23" strokeWidth="4" />
        
        {/* Helmet Visor Border + Visor Interior */}
        <path 
          d="M 32 60 
             C 32 40, 88 40, 88 60 
             C 88 76, 32 76, 32 60 Z" 
          fill="#150f23" 
          stroke="#150f23" 
          strokeWidth="4.5" 
          strokeLinejoin="round" 
        />
        
        {/* Sprout Leaf growing inside visor */}
        <path d="M 60 70 Q 57 58, 60 50" stroke="#fa7faa" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 60 52 C 54 52, 50 44, 60 42 C 67 44, 66 52, 60 52 Z" fill="#c2ef4e" stroke="#150f23" strokeWidth="2.5" />
        
        {/* Helmet highlight */}
        <path d="M 40 32 A 25 25 0 0 1 76 30" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.35" />

        {/* Left & Right ears/screws */}
        <rect x="16" y="52" width="6" height="16" rx="2" fill="#fa7faa" stroke="#150f23" strokeWidth="3" />
        <rect x="98" y="52" width="6" height="16" rx="2" fill="#fa7faa" stroke="#150f23" strokeWidth="3" />
      </svg>
    </div>
  );
}

// HydrationConeSticker is a cute orange/pink and lime traffic cone mascot for telemetry monitoring
export function HydrationConeSticker({ className = "", size = 120 }) {
  return (
    <div className={`sticker-float pointer-events-none select-none drop-shadow-md ${className}`} style={{ animationDelay: '3.2s' }}>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Sticker White Contour Outline */}
        <path 
          d="M 60 12 
             L 32 90 
             C 25 90, 18 95, 18 100
             C 18 105, 35 108, 60 108
             C 85 108, 102 105, 102 100
             C 102 95, 95 90, 88 90
             L 60 12 Z" 
          fill="#FFFFFF" 
          stroke="#FFFFFF" 
          strokeWidth="10" 
          strokeLinejoin="round" 
        />

        {/* Cone Base */}
        <ellipse cx="60" cy="98" rx="40" ry="8" fill="#150f23" stroke="#150f23" strokeWidth="4" />
        <ellipse cx="60" cy="97" rx="38" ry="7" fill="#6a5fc1" />

        {/* Cone Body */}
        <path 
          d="M 48 90 
             L 56 22 
             C 57 20, 63 20, 64 22 
             L 72 90 Z" 
          fill="#fa7faa" 
          stroke="#150f23" 
          strokeWidth="4" 
          strokeLinejoin="round" 
        />

        {/* Cone Stripe (Electric Lime) */}
        <path 
          d="M 44 76 
             L 47 60 
             L 73 60 
             L 76 76 
             C 76 78, 44 78, 44 76 Z" 
          fill="#c2ef4e" 
          stroke="#150f23" 
          strokeWidth="3.5" 
          strokeLinejoin="round" 
        />

        {/* Tiny Eyes on Cone */}
        <circle cx="56" cy="46" r="3.5" fill="#150f23" />
        <circle cx="64" cy="46" r="3.5" fill="#150f23" />
        <path d="M 58 50 Q 60 52, 62 50" stroke="#150f23" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

// LimeSquigglyDivider scales beautifully to width
export function LimeSquigglyDivider({ className = "" }) {
  return (
    <div className={`w-full overflow-hidden ${className}`}>
      <svg className="w-full h-4 min-w-[600px]" viewBox="0 0 1200 16" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path 
          d="M0,8 Q30,0 60,8 T120,8 T180,8 T240,8 T300,8 T360,8 T420,8 T480,8 T540,8 T600,8 T660,8 T720,8 T780,8 T840,8 T900,8 T960,8 T1020,8 T1080,8 T1140,8 T1200,8" 
          stroke="#c2ef4e" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
