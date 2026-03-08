import { motion } from "motion/react";
import { useEffect, useState } from "react";

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const hh = pad(now.getHours());
  const mm = pad(now.getMinutes());
  const ss = pad(now.getSeconds());
  const dayName = DAYS[now.getDay()];
  const date = `${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  return (
    <motion.div
      data-ocid="clock.section"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative flex flex-col items-center justify-center py-8 px-6 overflow-hidden"
    >
      {/* Soft blue halo behind clock */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-80 h-24 rounded-full blur-3xl opacity-10"
          style={{ background: "oklch(0.45 0.18 255)" }}
        />
      </div>

      {/* Label */}
      <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-3 relative z-10">
        Mission Clock — Live
      </p>

      {/* Time display */}
      <div className="relative z-10 font-mono-display flex items-center gap-1">
        <span className="text-5xl sm:text-6xl md:text-7xl font-bold tabular-nums text-foreground tracking-tight">
          {hh}
        </span>
        <motion.span
          className="text-4xl sm:text-5xl md:text-6xl font-light text-primary mx-0.5"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{
            duration: 1,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          :
        </motion.span>
        <span className="text-5xl sm:text-6xl md:text-7xl font-bold tabular-nums text-foreground tracking-tight">
          {mm}
        </span>
        <motion.span
          className="text-4xl sm:text-5xl md:text-6xl font-light text-primary mx-0.5"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{
            duration: 1,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          :
        </motion.span>
        <span className="text-5xl sm:text-6xl md:text-7xl font-bold tabular-nums text-primary tracking-tight">
          {ss}
        </span>
      </div>

      {/* Date line */}
      <div className="relative z-10 mt-3 flex items-center gap-3 font-mono-display text-xs sm:text-sm text-muted-foreground tracking-widest uppercase">
        <span>{dayName}</span>
        <span className="text-primary opacity-50">·</span>
        <span>{date}</span>
      </div>
    </motion.div>
  );
}
