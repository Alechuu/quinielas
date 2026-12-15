const FLAKES = [
  { left: "6%", size: 3, duration: 9, delay: -2, opacity: 0.8, cream: false },
  { left: "14%", size: 2, duration: 12, delay: -7, opacity: 0.55, cream: true },
  { left: "23%", size: 4, duration: 11, delay: -4, opacity: 0.7, cream: false },
  { left: "31%", size: 2, duration: 14, delay: -10, opacity: 0.45, cream: true },
  { left: "40%", size: 3, duration: 10, delay: -1, opacity: 0.65, cream: false },
  { left: "48%", size: 2, duration: 13, delay: -8, opacity: 0.5, cream: true },
  { left: "57%", size: 3, duration: 9.5, delay: -5, opacity: 0.75, cream: false },
  { left: "66%", size: 2, duration: 12.5, delay: -11, opacity: 0.4, cream: true },
  { left: "74%", size: 4, duration: 11.5, delay: -3, opacity: 0.6, cream: false },
  { left: "83%", size: 2, duration: 10.5, delay: -6, opacity: 0.5, cream: true },
  { left: "91%", size: 3, duration: 13.5, delay: -9, opacity: 0.7, cream: false },
  { left: "97%", size: 2, duration: 8.5, delay: -3.5, opacity: 0.45, cream: true },
];

const BULB_COLORS = ["#f3e2a8", "#1f8a45", "#e15a4a", "#fff6dd", "#0f6b3c"];

const BULBS = Array.from({ length: 20 }, (_, index) => ({
  color: BULB_COLORS[index % BULB_COLORS.length],
  delay: `${(index % 5) * 0.35}s`,
}));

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

export function ChristmasLights() {
  return (
    <div className="christmas-lights relative z-10" aria-hidden="true">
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
  );
}
