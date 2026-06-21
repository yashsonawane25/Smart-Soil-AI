import React, { useMemo } from 'react';

export default function BackgroundParticles() {
  // Generate random coordinates and parameters once on load to avoid layout shifts on state updates
  const stars = useMemo(() => {
    return Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 2 + 1, // 1px to 3px
      duration: `${Math.random() * 4 + 3}s`, // 3s to 7s twinkle duration
      delay: `${Math.random() * 5}s`,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Soft Ambient Color Glow Blobs (Visible in both polarities with adjusted opacity) */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-accent-violet/25 dark:bg-accent-violet/6 blur-3xl animate-drift-1" />
      <div className="absolute bottom-20 right-10 w-[400px] h-[400px] rounded-full bg-accent-pink/18 dark:bg-accent-pink/4 blur-3xl animate-drift-2" />
      <div className="absolute top-1/2 left-2/3 w-80 h-80 rounded-full bg-accent-lime/22 dark:bg-accent-lime/3 blur-3xl animate-drift-1" style={{ animationDelay: '5s' }} />

      {/* Twinkling Star Pinpricks */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-accent-violet dark:bg-white animate-twinkle"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--twinkle-duration': star.duration,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
