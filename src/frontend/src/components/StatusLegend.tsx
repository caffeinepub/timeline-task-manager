import { motion } from "motion/react";

const STATUSES = [
  {
    status: "starting",
    label: "Starting",
    color: "bg-status-starting",
    glow: "glow-starting",
    desc: "In progress",
  },
  {
    status: "waiting",
    label: "Waiting",
    color: "bg-status-waiting",
    glow: "glow-waiting",
    desc: "Pending / queued",
  },
  {
    status: "reprocess",
    label: "Reprocess",
    color: "bg-status-reprocess",
    glow: "glow-reprocess",
    desc: "Completed / retry",
  },
  {
    status: "failed",
    label: "Failed",
    color: "bg-status-failed",
    glow: "glow-failed",
    desc: "Error / blocked",
  },
];

export function StatusLegend() {
  return (
    <motion.div
      data-ocid="legend.section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="flex flex-wrap gap-3 justify-center items-center"
    >
      {STATUSES.map((s, i) => (
        <motion.div
          key={s.status}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 + i * 0.08, duration: 0.3 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-border shadow-sm text-xs font-mono"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${s.color} ${s.glow} flex-shrink-0`}
          />
          <span className="text-foreground font-semibold">{s.label}</span>
          <span className="text-muted-foreground hidden sm:inline">
            — {s.desc}
          </span>
        </motion.div>
      ))}
    </motion.div>
  );
}
