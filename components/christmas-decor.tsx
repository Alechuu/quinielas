const FLAKES = [
  { left: "5%", size: 4, duration: 11, delay: -2, opacity: 0.8, cream: false },
  { left: "12%", size: 3, duration: 14, delay: -8, opacity: 0.5, cream: true },
  { left: "20%", size: 5, duration: 12, delay: -4, opacity: 0.7, cream: false },
  { left: "28%", size: 3, duration: 16, delay: -11, opacity: 0.45, cream: true },
  { left: "37%", size: 4, duration: 10, delay: -1, opacity: 0.75, cream: false },
  { left: "46%", size: 3, duration: 15, delay: -7, opacity: 0.5, cream: true },
  { left: "55%", size: 5, duration: 12, delay: -5, opacity: 0.65, cream: false },
  { left: "63%", size: 3, duration: 13, delay: -9, opacity: 0.4, cream: true },
  { left: "72%", size: 4, duration: 11, delay: -3, opacity: 0.7, cream: false },
  { left: "80%", size: 3, duration: 14, delay: -6, opacity: 0.5, cream: true },
  { left: "88%", size: 5, duration: 12, delay: -10, opacity: 0.6, cream: false },
  { left: "95%", size: 3, duration: 9, delay: -2.5, opacity: 0.45, cream: true },
];

const BULB_COLORS = ["#e15a4a", "#f3e2a8", "#1f8a45", "#fff6dd", "#d4af37"];

const BULBS = Array.from({ length: 18 }, (_, index) => ({
  color: BULB_COLORS[index % BULB_COLORS.length],
  delay: `${(index % 6) * 0.28}s`,
}));

const GARLAND = Array.from({ length: 26 }, (_, index) => index);

const BAUBLES = [
  { color: "#c83b3b", cap: "#f3e2a8", delay: "0s" },
  { color: "#e3c36a", cap: "#fff6dd", delay: "0.45s" },
  { color: "#1f8a45", cap: "#f3e2a8", delay: "0.9s" },
];

function HollySprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 56 28"
      className={`h-7 w-12 shrink-0 sm:w-14 ${flip ? "-scale-x-100" : ""}`}
      aria-hidden="true"
    >
      <path d="M2 18c8-14 20-14 26-2-8 0-16 2-26 2z" fill="#146b34" />
      <path d="M6 16c6-6 12-6 16-1" stroke="#0d4a24" strokeWidth="0.7" fill="none" />
      <path d="M28 16c8-14 24-10 26 2-12-1-20 2-26-2z" fill="#1c7a3c" />
      <path d="M34 13c6-3 12-1 16 3" stroke="#0d4a24" strokeWidth="0.7" fill="none" />
      <circle cx="27" cy="18" r="3.2" fill="#d23b3b" />
      <circle cx="21.5" cy="20.5" r="2.2" fill="#e15a4a" />
      <circle cx="32" cy="21" r="2" fill="#a82830" />
    </svg>
  );
}

function PineTuft() {
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden="true">
      <path d="M14 2 22 12h-4l6 10H4l6-10H6z" fill="#0f6a38" />
      <path d="M14 7 19 14h-3l4 7H8l4-7h-3z" fill="#1a8a48" />
      <rect x="12.5" y="21" width="3" height="6" rx="0.5" fill="#6b4226" />
    </svg>
  );
}

function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`festive-star h-4 w-4 ${className}`} aria-hidden="true">
      <path
        d="M12 1.4 14.7 8h6.9l-5.6 4.2 2.1 6.8L12 15.2 6 18.9l2.1-6.8L2.4 8h6.9z"
        fill="#f3e2a8"
      />
    </svg>
  );
}

function Bow() {
  return (
    <svg viewBox="0 0 72 44" className="h-9 w-14 sm:h-11 sm:w-16" aria-hidden="true">
      <path d="M36 20C28 6 8 6 6 20c10 3 20 3 30 0z" fill="#c83b3b" />
      <path d="M36 20c8-14 28-14 30 0-10 3-20 3-30 0z" fill="#a82e34" />
      <path d="M30 22c-1 8-4 14-8 18" stroke="#c83b3b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M42 22c1 8 4 14 8 18" stroke="#a82e34" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <circle cx="36" cy="20" r="5" fill="#e3c36a" />
    </svg>
  );
}

function Bauble({
  color,
  cap,
  delay,
}: {
  color: string;
  cap: string;
  delay: string;
}) {
  return (
    <div className="bauble w-9 sm:w-11" style={{ animationDelay: delay }}>
      <svg viewBox="0 0 40 68" className="h-auto w-full" aria-hidden="true">
        <line x1="20" y1="0" x2="20" y2="12" stroke="#e3c36a" strokeWidth="1.6" />
        <rect x="13" y="10" width="14" height="7" rx="1.6" fill={cap} />
        <circle cx="20" cy="40" r="16" fill={color} />
        <ellipse cx="14" cy="34" rx="4" ry="7" fill="#fff" opacity="0.35" />
        <path d="M6 42h28" stroke="#fff" strokeWidth="1.4" opacity="0.28" />
        <circle cx="20" cy="40" r="16" fill="none" stroke="#000" strokeOpacity="0.15" />
      </svg>
    </div>
  );
}

export function ChristmasSnow() {
  return (
    <div className="christmas-snow" aria-hidden="true">
      {FLAKES.map((flake) => (
        <span
          key={flake.left}
          className="snowflake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            backgroundColor: flake.cream ? "#f3e2a8" : "#ffffff",
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export function FestiveCluster() {
  return (
    <div className="relative min-w-0 flex-1 self-stretch" aria-hidden="true">
      <div className="absolute inset-x-0 top-0 flex items-start gap-0.5 overflow-hidden">
        {GARLAND.slice(0, 14).map((index) =>
          index % 5 === 4 ? (
            <PineTuft key={index} />
          ) : (
            <HollySprig key={index} flip={index % 2 === 1} />
          )
        )}
      </div>

      <Star className="absolute top-9 left-[6%]" />
      <Star className="absolute top-12 right-[8%] h-5 w-5" />
      <Star className="absolute top-[46%] left-[18%] h-3 w-3" />
      <Star className="absolute bottom-10 right-[22%] h-3.5 w-3.5" />

      <div className="absolute top-7 left-1/2 -translate-x-1/2">
        <Bow />
      </div>

      <div className="absolute inset-x-1 bottom-1 flex items-end justify-around lg:bottom-auto lg:top-16">
        {BAUBLES.map((bauble) => (
          <Bauble key={bauble.color} {...bauble} />
        ))}
      </div>

      <div className="absolute inset-x-0 top-[40%] hidden flex-col items-center gap-3 lg:flex">
        <div className="flex w-full justify-center overflow-hidden">
          {GARLAND.slice(0, 6).map((index) =>
            index % 3 === 2 ? (
              <PineTuft key={`mid-${index}`} />
            ) : (
              <HollySprig key={`mid-${index}`} flip={index % 2 === 0} />
            )
          )}
        </div>
        <Star className="absolute -left-1 top-10 h-5 w-5" />
        <Star className="absolute right-2 top-16 h-3.5 w-3.5" />
        <div className="mt-3 flex w-full items-end justify-around px-1">
          <Bauble color="#fff6dd" cap="#c83b3b" delay="0.2s" />
          <Bauble color="#d23b3b" cap="#e3c36a" delay="0.7s" />
        </div>
      </div>
    </div>
  );
}

export function ChristmasTrim() {
  return (
    <div className="relative z-10 mt-1" aria-hidden="true">
      <div className="flex h-7 items-end overflow-hidden">
        {GARLAND.map((index) =>
          index % 6 === 5 ? (
            <PineTuft key={index} />
          ) : (
            <HollySprig key={index} flip={index % 2 === 0} />
          )
        )}
      </div>
      <div className="christmas-lights">
        {BULBS.map((bulb, index) => (
          <span
            key={`${bulb.color}-${index}`}
            className="christmas-bulb"
            style={{
              backgroundColor: bulb.color,
              color: bulb.color,
              animationDelay: bulb.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
