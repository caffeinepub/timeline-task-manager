import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  Edit2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { type Event, EventStatus } from "../hooks/useQueries";
import { STATUS_CONFIG } from "./EventNode";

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

interface SnakeEventCardProps {
  event: Event;
  globalIndex: number;
  /** true = card renders ABOVE the dot, false = card renders BELOW */
  isAbove: boolean;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
  onStatusChange: (id: bigint, status: EventStatus) => void;
  isUpdatingStatus: boolean;
}

export function SnakeEventCard({
  event,
  globalIndex,
  isAbove,
  onEdit,
  onDelete,
  onStatusChange,
  isUpdatingStatus,
}: SnakeEventCardProps) {
  const cfg = STATUS_CONFIG[event.status] ?? STATUS_CONFIG[EventStatus.waiting];
  const ocidIndex = globalIndex + 1;

  const card = (
    <motion.div
      data-ocid={`event.item.${ocidIndex}`}
      initial={{ opacity: 0, y: isAbove ? 20 : -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: globalIndex * 0.07, duration: 0.4, ease: "easeOut" }}
      className={`w-52 rounded-xl border overflow-hidden ${cfg.borderColor} card-glass`}
      style={{
        boxShadow: `0 2px 16px 0 ${
          event.status === EventStatus.starting
            ? "rgba(59,100,246,0.10)"
            : event.status === EventStatus.waiting
              ? "rgba(200,150,8,0.10)"
              : event.status === EventStatus.failed
                ? "rgba(220,60,60,0.10)"
                : "rgba(30,180,80,0.10)"
        }, 0 1px 4px rgba(0,0,0,0.04)`,
      }}
    >
      {/* Status bar top */}
      <div className={`h-1 w-full ${cfg.bgClass} opacity-90`} />

      <div className="p-3 space-y-2">
        {/* Title + badge */}
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-1">
            <h3 className="font-heading font-semibold text-foreground text-sm leading-tight line-clamp-2 flex-1">
              {event.title}
            </h3>
            <span
              className={`flex-shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${cfg.badgeStyle} ml-1`}
            >
              {cfg.label}
            </span>
          </div>

          {/* Scheduled time */}
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground">
            <Calendar className="w-2.5 h-2.5 flex-shrink-0 text-primary" />
            <span className="truncate">{formatDate(event.scheduledTime)}</span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Info rows */}
        <div className="space-y-1.5 text-[10px] font-mono">
          {event.assignedTo && (
            <div className="flex items-start gap-1.5 text-muted-foreground">
              <User className="w-2.5 h-2.5 flex-shrink-0 mt-0.5 text-primary" />
              <div className="min-w-0">
                <span className="text-foreground font-semibold">
                  Assigned:{" "}
                </span>
                <span className="truncate">{event.assignedTo}</span>
              </div>
            </div>
          )}
          {event.email && (
            <div className="flex items-start gap-1.5 text-muted-foreground">
              <Mail className="w-2.5 h-2.5 flex-shrink-0 mt-0.5 text-primary" />
              <div className="min-w-0">
                <span className="text-foreground font-semibold">Email: </span>
                <span className="break-all">{event.email}</span>
              </div>
            </div>
          )}
          {event.phone && (
            <div className="flex items-start gap-1.5 text-muted-foreground">
              <Phone className="w-2.5 h-2.5 flex-shrink-0 mt-0.5 text-primary" />
              <div className="min-w-0">
                <span className="text-foreground font-semibold">Phone: </span>
                <span>{event.phone}</span>
              </div>
            </div>
          )}
          {event.description && (
            <p className="text-muted-foreground leading-relaxed line-clamp-2 italic pt-0.5">
              {event.description}
            </p>
          )}
          {event.comment && (
            <div className="flex items-start gap-1.5 text-muted-foreground bg-accent/60 rounded-md p-1.5">
              <MessageSquare className="w-2.5 h-2.5 flex-shrink-0 mt-0.5 text-primary" />
              <div className="min-w-0">
                <span className="text-foreground font-semibold">Note: </span>
                <span className="line-clamp-2">{event.comment}</span>
              </div>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-muted-foreground pt-0.5">
            <span className="text-[9px] opacity-60">
              Created {formatCreatedAt(event.createdAt)}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Actions */}
        <div className="flex items-center gap-1 flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                data-ocid={`event.status.select.${ocidIndex}`}
                disabled={isUpdatingStatus}
                className="h-6 text-[10px] px-1.5 gap-1 text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                <RefreshCw className="w-2.5 h-2.5" />
                Status
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="bg-popover border-border min-w-32"
              align="start"
            >
              {(Object.values(EventStatus) as EventStatus[]).map((s) => {
                const sc = STATUS_CONFIG[s];
                return (
                  <DropdownMenuItem
                    key={s}
                    onClick={() => onStatusChange(event.id, s)}
                    className="text-xs gap-2 cursor-pointer"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${sc.bgClass} flex-shrink-0`}
                    />
                    {sc.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            data-ocid={`event.edit_button.${ocidIndex}`}
            onClick={() => onEdit(event)}
            className="h-6 text-[10px] px-1.5 gap-1 text-muted-foreground hover:text-primary hover:bg-accent"
          >
            <Edit2 className="w-2.5 h-2.5" />
            Edit
          </Button>

          <Button
            variant="ghost"
            size="sm"
            data-ocid={`event.delete_button.${ocidIndex}`}
            onClick={() => onDelete(event)}
            className="h-6 text-[10px] px-1.5 gap-1 text-muted-foreground hover:text-status-failed hover:bg-destructive/10"
          >
            <Trash2 className="w-2.5 h-2.5" />
            Del
          </Button>
        </div>
      </div>
    </motion.div>
  );

  // Connector stem from card to dot
  const stem = (
    <div
      className="w-px mx-auto flex-shrink-0"
      style={{
        height: 28,
        background:
          "linear-gradient(to bottom, oklch(0.45 0.18 255 / 0.12), oklch(0.45 0.18 255 / 0.4))",
      }}
    />
  );

  return (
    <div className="flex flex-col items-center">
      {isAbove ? (
        <>
          {card}
          {stem}
        </>
      ) : (
        <>
          {stem}
          {card}
        </>
      )}
    </div>
  );
}
