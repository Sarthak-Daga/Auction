"use client";

interface StatsLoaderProps {
  className?: string;
}

export function StatsLoader({ className = "" }: StatsLoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
      {/* Shimmer effect */}
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 border-4 border-electric-blue/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-electric-blue rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl">📊</span>
        </div>
      </div>

      <div className="text-center space-y-2">
        <p className="text-gold-light text-lg font-medium">Loading Statistics</p>
        <p className="text-secondary text-sm">Please wait while we fetch the data</p>
      </div>

      {/* Skeleton rows */}
      <div className="mt-8 space-y-2 w-full max-w-md">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-8 bg-white/5 rounded animate-pulse"
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
    </div>
  );
}