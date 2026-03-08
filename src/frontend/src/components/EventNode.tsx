import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { type Event, EventStatus } from "../hooks/useQueries";

interface StatusConfig {
  label: string;
  bgClass: string;
  textColor: string;
  glowClass: string;
  borderColor: string;
  badgeStyle: string;
}

export const STATUS_CONFIG: Record<EventStatus, StatusConfig> = {
  [EventStatus.starting]: {
    label: "Starting",
    bgClass: "bg-status-starting",
    textColor: "text-[oklch(0.5_0.2_255)]",
    glowClass: "glow-starting",
    borderColor: "border-[oklch(0.5_0.2_255_/_0.35)]",
    badgeStyle:
      "bg-[oklch(0.5_0.2_255_/_0.12)] text-[oklch(0.4_0.2_255)] border border-[oklch(0.5_0.2_255_/_0.3)]",
  },
  [EventStatus.waiting]: {
    label: "Waiting",
    bgClass: "bg-status-waiting",
    textColor: "text-[oklch(0.62_0.17_85)]",
    glowClass: "glow-waiting",
    borderColor: "border-[oklch(0.72_0.17_85_/_0.35)]",
    badgeStyle:
      "bg-[oklch(0.72_0.17_85_/_0.12)] text-[oklch(0.55_0.15_85)] border border-[oklch(0.72_0.17_85_/_0.3)]",
  },
  [EventStatus.failed]: {
    label: "Failed",
    bgClass: "bg-status-failed",
    textColor: "text-[oklch(0.58_0.22_25)]",
    glowClass: "glow-failed",
    borderColor: "border-[oklch(0.58_0.22_25_/_0.35)]",
    badgeStyle:
      "bg-[oklch(0.58_0.22_25_/_0.12)] text-[oklch(0.48_0.22_25)] border border-[oklch(0.58_0.22_25_/_0.3)]",
  },
  [EventStatus.reprocess]: {
    label: "Reprocess",
    bgClass: "bg-status-reprocess",
    textColor: "text-[oklch(0.52_0.2_145)]",
    glowClass: "glow-reprocess",
    borderColor: "border-[oklch(0.62_0.2_145_/_0.35)]",
    badgeStyle:
      "bg-[oklch(0.62_0.2_145_/_0.12)] text-[oklch(0.48_0.18_145)] border border-[oklch(0.62_0.2_145_/_0.3)]",
  },
};

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function formatCreatedAt(ts: bigint): string {
  try {
    // Motoko timestamp is in nanoseconds
    const ms = Number(ts) / 1_000_000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return ts.toString();
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return ts.toString();
  }
}

interface EventNodeProps {
  event: Event;
  index: number;
  isLast: boolean;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
  onStatusChange: (id: bigint, status: EventStatus) => void;
  isUpdatingStatus: boolean;
}

export function EventNode({
  event,
  index,
  isLast,
  onEdit,
  onDelete,
  onStatusChange,
  isUpdatingStatus,
}: EventNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[event.status] ?? STATUS_CONFIG[EventStatus.waiting];
  const ocidIndex = index + 1;

  return (
    <motion.div
      data-ocid={`event.item.${ocidIndex}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: "easeOut" }}
      className="relative flex gap-4 sm:gap-6"
    >
      {/* Timeline spine */}
      <div
        className="flex flex-col items-center flex-shrink-0"
        style={{ width: 32 }}
      >
        {/* Dot */}
        <motion.button
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setExpanded((e) => !e)}
          className={`relative z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 cursor-pointer ${cfg.bgClass} ${cfg.glowClass} ${cfg.borderColor} transition-all duration-300`}
          style={{ marginTop: 12 }}
          aria-label={`Toggle ${event.title}`}
        >
          {/* Inner pulse ring for active/starting */}
          {event.status === EventStatus.starting && (
            <motion.span
              className={`absolute inset-0 rounded-full ${cfg.bgClass} opacity-40`}
              animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
            />
          )}
          <span className="w-2.5 h-2.5 rounded-full bg-white opacity-95 shadow-sm" />
        </motion.button>

        {/* Connecting line to next node */}
        {!isLast && (
          <div
            className="w-px flex-1 timeline-line mt-1"
            style={{ minHeight: 24 }}
          />
        )}
      </div>

      {/* Card */}
      <div className="flex-1 pb-6 min-w-0">
        {/* Header row */}
        <motion.div
          className={`card-glass rounded-xl p-4 cursor-pointer select-none transition-all duration-200 hover:border-primary/30 ${expanded ? cfg.borderColor : ""}`}
          onClick={() => setExpanded((e) => !e)}
          whileHover={{ scale: 1.005 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-semibold text-foreground text-base leading-tight truncate">
                  {event.title}
                </h3>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono font-semibold ${cfg.badgeStyle}`}
                >
                  {cfg.label}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1.5 text-muted-foreground text-xs font-mono">
                <Clock className="w-3 h-3 flex-shrink-0" />
                <span>{formatDate(event.scheduledTime)}</span>
                {event.assignedTo && (
                  <>
                    <span className="opacity-40">·</span>
                    <User className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate max-w-[120px]">
                      {event.assignedTo}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Expand icon */}
            <div className="flex-shrink-0 text-muted-foreground mt-0.5">
              {expanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>
        </motion.div>

        {/* Expanded detail panel */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div
                className={`card-glass rounded-xl p-4 space-y-3 border-l-2 ${cfg.borderColor}`}
              >
                {/* Description */}
                {event.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {event.description}
                  </p>
                )}

                {/* Info grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {event.assignedTo && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                      <span className="font-semibold text-foreground">
                        Assigned:
                      </span>
                      <span className="truncate">{event.assignedTo}</span>
                    </div>
                  )}
                  {event.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                      <span className="font-semibold text-foreground">
                        Email:
                      </span>
                      <span className="truncate">{event.email}</span>
                    </div>
                  )}
                  {event.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                      <span className="font-semibold text-foreground">
                        Phone:
                      </span>
                      <span>{event.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                    <span className="font-semibold text-foreground">
                      Created:
                    </span>
                    <span>{formatCreatedAt(event.createdAt)}</span>
                  </div>
                </div>

                {/* Comment */}
                {event.comment && (
                  <div className="flex items-start gap-2 text-xs text-muted-foreground bg-accent/60 rounded-lg p-3">
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-primary" />
                    <div>
                      <span className="font-semibold text-foreground font-mono">
                        Note:{" "}
                      </span>
                      {event.comment}
                    </div>
                  </div>
                )}

                {/* Actions row */}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {/* Status change dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        data-ocid={`event.status.select.${ocidIndex}`}
                        disabled={isUpdatingStatus}
                        className="h-7 text-xs gap-1.5 bg-white border-border text-muted-foreground hover:text-foreground hover:bg-accent"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Change Status
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="bg-white border-border min-w-36"
                      align="start"
                    >
                      {(Object.values(EventStatus) as EventStatus[]).map(
                        (s) => {
                          const sc = STATUS_CONFIG[s];
                          return (
                            <DropdownMenuItem
                              key={s}
                              onClick={() => onStatusChange(event.id, s)}
                              className="text-xs gap-2 cursor-pointer focus:bg-accent"
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${sc.bgClass} flex-shrink-0`}
                              />
                              {sc.label}
                            </DropdownMenuItem>
                          );
                        },
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="ghost"
                    size="sm"
                    data-ocid={`event.edit_button.${ocidIndex}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(event);
                    }}
                    className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-primary hover:bg-accent"
                  >
                    <Edit2 className="w-3 h-3" />
                    Edit
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    data-ocid={`event.delete_button.${ocidIndex}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(event);
                    }}
                    className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-status-failed hover:bg-destructive/10"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// Re-export Badge to avoid unused import warning
export { Badge };
