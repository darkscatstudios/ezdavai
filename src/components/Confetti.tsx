import { useMemo } from "react";

const COLORS = ["#e3563e", "#f2c44f", "#1c8b70", "#315f9f", "#6a4b7a", "#f6e7c4"];

export function Confetti({ pieces = 34 }: { pieces?: number }) {
  const items = useMemo(() => {
    return Array.from({ length: pieces }, (_, index) => {
      // Generador determinista pequeño: no cambia entre renders.
      const rnd = (n: number) => ((Math.sin(index * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
      return {
        left: `${Math.round(rnd(1) * 100)}%`,
        delay: `${(rnd(2) * 0.5).toFixed(2)}s`,
        duration: `${(1.8 + rnd(3) * 1.4).toFixed(2)}s`,
        drift: `${Math.round((rnd(4) - 0.5) * 360)}px`,
        spin: `${Math.round((rnd(5) - 0.5) * 900)}deg`,
        size: `${8 + Math.round(rnd(6) * 10)}px`,
        color: COLORS[index % COLORS.length],
        round: rnd(7) > 0.55,
        rotate: `${Math.round(rnd(8) * 180)}deg`,
      };
    });
  }, [pieces]);

  return (
    <div className="confetti" aria-hidden="true">
      {items.map((item, index) => (
        <span
          key={index}
          className={`confetti-piece${item.round ? " is-round" : ""}`}
          style={
            {
              left: item.left,
              width: item.size,
              height: item.round ? item.size : `calc(${item.size} * 0.55)`,
              backgroundColor: item.color,
              animationDelay: item.delay,
              animationDuration: item.duration,
              "--drift": item.drift,
              "--spin": item.spin,
              "--rotate": item.rotate,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
