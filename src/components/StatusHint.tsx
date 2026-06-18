import { useGestureStore } from "@/store/gestureStore";

export default function StatusHint() {
  const { hint, feedback } = useGestureStore();

  const colorClass =
    feedback === "success"
      ? "text-neon-green"
      : feedback === "error"
        ? "text-neon-red"
        : "text-neon-cyan";

  return (
    <div className="text-center animate-fade-in">
      <div className="flex items-center justify-center gap-3 mb-2">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke={feedback === "success" ? "#00ff88" : feedback === "error" ? "#ff3366" : "#00f0ff"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-colors duration-300"
        >
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <h1 className="font-display text-2xl font-bold tracking-wider text-white/90">
          GESTURE LOCK
        </h1>
      </div>
      <p
        className={`font-body text-lg font-medium tracking-wide transition-colors duration-300 ${colorClass}`}
      >
        {hint}
      </p>
    </div>
  );
}
