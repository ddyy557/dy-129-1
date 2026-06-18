import { useCallback, useRef, useState, useEffect } from "react";
import { useGestureStore } from "@/store/gestureStore";

const GRID_SIZE = 3;
const PAD_SIZE = 320;
const DOT_RADIUS = 12;
const OUTER_RADIUS = 24;
const HIT_RADIUS = 36;

interface DotCenter {
  index: number;
  x: number;
  y: number;
}

function getDotCenters(padSize: number): DotCenter[] {
  const spacing = padSize / (GRID_SIZE + 1);
  const centers: DotCenter[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      centers.push({
        index: row * GRID_SIZE + col,
        x: spacing * (col + 1),
        y: spacing * (row + 1),
      });
    }
  }
  return centers;
}

export default function GesturePad() {
  const {
    mode,
    feedback,
    savedPattern,
    firstPattern,
    setMode,
    setFeedback,
    setHint,
    setFirstPattern,
    savePattern,
    resetToUnlock,
    enterSetting,
  } = useGestureStore();

  const [selectedDots, setSelectedDots] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [shaking, setShaking] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [lineKeys, setLineKeys] = useState<Set<string>>(new Set());

  const padRef = useRef<HTMLDivElement>(null);
  const dotCentersRef = useRef<DotCenter[]>(getDotCenters(PAD_SIZE));
  const rafRef = useRef<number>(0);

  const dotCenters = dotCentersRef.current;

  const getRelativePos = useCallback((clientX: number, clientY: number) => {
    if (!padRef.current) return null;
    const rect = padRef.current.getBoundingClientRect();
    const scaleX = PAD_SIZE / rect.width;
    const scaleY = PAD_SIZE / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const hitTest = useCallback(
    (x: number, y: number, dots: number[]): number | null => {
      for (const dc of dotCenters) {
        if (dots.includes(dc.index)) continue;
        const dist = Math.sqrt((x - dc.x) ** 2 + (y - dc.y) ** 2);
        if (dist <= HIT_RADIUS) return dc.index;
      }
      return null;
    },
    [dotCenters]
  );

  const handleStart = useCallback(
    (clientX: number, clientY: number) => {
      if (feedback !== "idle") return;
      const pos = getRelativePos(clientX, clientY);
      if (!pos) return;

      const hit = hitTest(pos.x, pos.y, []);
      if (hit !== null) {
        setSelectedDots([hit]);
        setIsDrawing(true);
        setCursorPos(pos);
        setLineKeys(new Set());
      }
    },
    [feedback, getRelativePos, hitTest]
  );

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!isDrawing) return;
      const pos = getRelativePos(clientX, clientY);
      if (!pos) return;

      setCursorPos(pos);

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setSelectedDots((prev) => {
          const hit = hitTest(pos.x, pos.y, prev);
          if (hit !== null && !prev.includes(hit)) {
            const lastDot = prev[prev.length - 1];
            const newLineKey = `l-${lastDot}-${hit}`;
            setLineKeys((prevKeys) => new Set(prevKeys).add(newLineKey));
            return [...prev, hit];
          }
          return prev;
        });
      });
    },
    [isDrawing, getRelativePos, hitTest]
  );

  const handleEnd = useCallback(() => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setCursorPos(null);
    cancelAnimationFrame(rafRef.current);

    if (selectedDots.length < 3) {
      setFeedback("error");
      setShaking(true);
      setFlashing(true);
      setHint("至少需要连接3个点");

      setTimeout(() => {
        setShaking(false);
        setFlashing(false);
        setSelectedDots([]);
        setFeedback("idle");
        setLineKeys(new Set());
        const currentMode = useGestureStore.getState().mode;
        const hints: Record<string, string> = {
          unlock: "绘制手势以解锁",
          setting: "请绘制新手势密码",
          confirm: "请再次绘制以确认",
        };
        setHint(hints[currentMode] || "绘制手势");
      }, 800);

      return;
    }

    if (mode === "unlock") {
      const isMatch =
        savedPattern &&
        savedPattern.length === selectedDots.length &&
        savedPattern.every((v, i) => v === selectedDots[i]);

      if (isMatch) {
        setFeedback("success");
        setHint("解锁成功");
      } else {
        setFeedback("error");
        setShaking(true);
        setFlashing(true);
        setHint("密码错误，请重试");
        setTimeout(() => {
          setShaking(false);
          setFlashing(false);
          setSelectedDots([]);
          setFeedback("idle");
          setLineKeys(new Set());
          setHint("绘制手势以解锁");
        }, 1000);
        return;
      }

      setTimeout(() => {
        setSelectedDots([]);
        setFeedback("idle");
        setHint("绘制手势以解锁");
      }, 2000);
    } else if (mode === "setting") {
      setFirstPattern([...selectedDots]);
      setMode("confirm");

      setTimeout(() => {
        setSelectedDots([]);
      }, 400);
    } else if (mode === "confirm") {
      const isMatch =
        firstPattern &&
        firstPattern.length === selectedDots.length &&
        firstPattern.every((v, i) => v === selectedDots[i]);

      if (isMatch) {
        setFeedback("success");
        setHint("密码设置成功");
        savePattern([...selectedDots]);

        setTimeout(() => {
          setSelectedDots([]);
          setMode("unlock");
          setFeedback("idle");
        }, 1200);
      } else {
        setFeedback("error");
        setShaking(true);
        setFlashing(true);
        setHint("两次不一致，请重新设置");

        setTimeout(() => {
          setShaking(false);
          setFlashing(false);
          setSelectedDots([]);
          setFirstPattern(null);
          setMode("setting");
          setFeedback("idle");
          setLineKeys(new Set());
        }, 1000);
      }
    }
  }, [isDrawing, selectedDots, mode, savedPattern, firstPattern, setFeedback, setHint, setMode, setFirstPattern, savePattern]);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      handleStart(e.clientX, e.clientY);
    },
    [handleStart]
  );

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      handleMove(e.clientX, e.clientY);
    },
    [handleMove]
  );

  const onMouseUp = useCallback(() => {
    handleEnd();
  }, [handleEnd]);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleStart(touch.clientX, touch.clientY);
    },
    [handleStart]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    },
    [handleMove]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      handleEnd();
    },
    [handleEnd]
  );

  useEffect(() => {
    const onMouseUpGlobal = () => {
      if (isDrawing) handleEnd();
    };
    window.addEventListener("mouseup", onMouseUpGlobal);
    window.addEventListener("touchend", onMouseUpGlobal);
    return () => {
      window.removeEventListener("mouseup", onMouseUpGlobal);
      window.removeEventListener("touchend", onMouseUpGlobal);
    };
  }, [isDrawing, handleEnd]);

  const lineColor = feedback === "success" ? "#00ff88" : feedback === "error" ? "#ff3366" : "#00f0ff";
  const lineGlowClass = feedback === "success" ? "line-glow-success" : feedback === "error" ? "line-glow-error" : "line-glow";

  const buildLines = () => {
    const lines: { x1: number; y1: number; x2: number; y2: number; key: string }[] = [];
    for (let i = 0; i < selectedDots.length - 1; i++) {
      const from = dotCenters[selectedDots[i]];
      const to = dotCenters[selectedDots[i + 1]];
      lines.push({ x1: from.x, y1: from.y, x2: to.x, y2: to.y, key: `l-${from.index}-${to.index}` });
    }
    if (cursorPos && selectedDots.length > 0 && isDrawing) {
      const last = dotCenters[selectedDots[selectedDots.length - 1]];
      lines.push({ x1: last.x, y1: last.y, x2: cursorPos.x, y2: cursorPos.y, key: "cursor-line" });
    }
    return lines;
  };

  const lines = buildLines();
  const dotState = (index: number) => {
    if (!selectedDots.includes(index)) return "";
    return feedback === "success" ? "success" : feedback === "error" ? "error" : "active";
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        ref={padRef}
        className={`gesture-pad relative glass-panel rounded-2xl ${shaking ? "shake-strong" : ""} ${flashing ? "flash-red-bg" : ""} ${feedback === "success" ? "animate-success-bg" : ""}`}
        style={{ width: PAD_SIZE, height: PAD_SIZE }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <svg
          width={PAD_SIZE}
          height={PAD_SIZE}
          className="absolute inset-0 pointer-events-none"
        >
          {lines.map((l) => (
            <line
              key={l.key}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke={lineColor}
              strokeWidth={4}
              strokeLinecap="round"
              className={`${lineGlowClass} ${l.key !== "cursor-line" && lineKeys.has(l.key) ? "line-draw" : ""}`}
              style={{
                opacity: l.key === "cursor-line" ? 0.5 : 1,
                transition: "stroke 0.2s ease",
              }}
            />
          ))}
        </svg>

        {dotCenters.map((dc) => {
          const state = dotState(dc.index);
          return (
            <div
              key={dc.index}
              className={`dot-outer absolute rounded-full flex items-center justify-center ${state}`}
              style={{
                left: dc.x - OUTER_RADIUS,
                top: dc.y - OUTER_RADIUS,
                width: OUTER_RADIUS * 2,
                height: OUTER_RADIUS * 2,
                border: `2px solid ${state === "success" ? "#00ff88" : state === "error" ? "#ff3366" : state === "active" ? "#00f0ff" : "rgba(0, 240, 255, 0.3)"}`,
              }}
            >
              <div
                className={`dot-inner rounded-full ${state}`}
                style={{
                  width: DOT_RADIUS * 2,
                  height: DOT_RADIUS * 2,
                  backgroundColor: state === "active" ? "#00f0ff" : state === "success" ? "#00ff88" : state === "error" ? "#ff3366" : "rgba(0, 240, 255, 0.2)",
                }}
              />
              {state === "active" && (
                <div
                  className="dot-ripple absolute rounded-full"
                  style={{
                    width: OUTER_RADIUS * 2,
                    height: OUTER_RADIUS * 2,
                    border: "2px solid rgba(0, 240, 255, 0.4)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        {mode === "unlock" && savedPattern && (
          <button
            className="glass-btn font-body text-sm px-5 py-2 rounded-lg text-neon-cyan flex items-center gap-2"
            onClick={enterSetting}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            修改密码
          </button>
        )}
        {(mode === "setting" || mode === "confirm") && (
          <button
            className="glass-btn font-body text-sm px-5 py-2 rounded-lg text-neon-red flex items-center gap-2"
            onClick={resetToUnlock}
            style={{ color: "#ff3366" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
            取消
          </button>
        )}
      </div>
    </div>
  );
}
