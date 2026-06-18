import { useGestureStore } from "@/store/gestureStore";
import GesturePad from "@/components/GesturePad";
import StatusHint from "@/components/StatusHint";

export default function Home() {
  const { feedback } = useGestureStore();

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center bg-grid transition-colors duration-500 ${feedback === "success" ? "bg-[#0a2a1a]" : "bg-deep-bg"}`}
    >
      <div className="flex flex-col items-center gap-8">
        <StatusHint />

        {feedback === "success" && (
          <div className="animate-scale-in flex flex-col items-center justify-center gap-4">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(0,255,136,0.3) 0%, transparent 70%)",
                  transform: "scale(2)",
                  animation: "successPulse 1.5s ease-in-out infinite",
                }}
              />
              <svg
                width="80"
                height="80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#00ff88"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="relative"
                style={{ filter: "drop-shadow(0 0 16px rgba(0,255,136,0.8))" }}
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <div className="success-text">
              <span
                className="font-display text-3xl font-bold tracking-widest"
                style={{
                  color: "#00ff88",
                  textShadow: "0 0 20px rgba(0,255,136,0.8), 0 0 40px rgba(0,255,136,0.4)",
                }}
              >
                解 锁
              </span>
            </div>
          </div>
        )}

        <GesturePad />
      </div>

      <div className="absolute bottom-6 text-center">
        <p className="font-body text-xs text-white/20 tracking-widest">
          GESTURE PASSWORD · SECURE UNLOCK
        </p>
      </div>
    </div>
  );
}
