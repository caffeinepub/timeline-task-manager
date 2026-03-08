import { Skeleton } from "@/components/ui/skeleton";
import { CalendarX } from "lucide-react";
import { motion } from "motion/react";
import type { Event, EventStatus } from "../hooks/useQueries";
import { EventNode } from "./EventNode";

interface TimelineProps {
  events: Event[];
  isLoading: boolean;
  isError: boolean;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
  onStatusChange: (id: bigint, status: EventStatus) => void;
  isUpdatingStatus: boolean;
}

function sortByScheduledTime(events: Event[]): Event[] {
  return [...events].sort((a, b) => {
    const da = new Date(a.scheduledTime).getTime();
    const db = new Date(b.scheduledTime).getTime();
    if (Number.isNaN(da) || Number.isNaN(db)) return 0;
    return da - db;
  });
}

export function Timeline({
  events,
  isLoading,
  isError,
  onEdit,
  onDelete,
  onStatusChange,
  isUpdatingStatus,
}: TimelineProps) {
  const sorted = sortByScheduledTime(events);

  return (
    <section
      data-ocid="timeline.section"
      className="w-full max-w-2xl mx-auto px-4"
    >
      {/* Loading skeleton */}
      {isLoading && (
        <div data-ocid="event.loading_state" className="space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-4 sm:gap-6">
              <div
                className="flex flex-col items-center flex-shrink-0"
                style={{ width: 32 }}
              >
                <Skeleton className="w-8 h-8 rounded-full mt-3 bg-[oklch(0.2_0.01_260)]" />
                {i < 4 && (
                  <Skeleton
                    className="w-px flex-1 mt-1 bg-[oklch(0.2_0.01_260)]"
                    style={{ minHeight: 80 }}
                  />
                )}
              </div>
              <div className="flex-1 pt-2">
                <Skeleton className="h-16 rounded-xl bg-[oklch(0.17_0.01_260)]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div
          data-ocid="event.error_state"
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-[oklch(0.62_0.22_25_/_0.15)] flex items-center justify-center mb-4">
            <CalendarX className="w-6 h-6 text-status-failed" />
          </div>
          <p className="font-heading text-foreground font-semibold">
            Failed to load events
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            Check your connection and try again.
          </p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && sorted.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="relative mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: "oklch(0.18 0.015 260)" }}
            >
              <CalendarX className="w-8 h-8 text-muted-foreground" />
            </div>
            <div
              className="absolute inset-0 rounded-full blur-xl opacity-20"
              style={{ background: "oklch(0.78 0.16 202)" }}
            />
          </div>
          <p className="font-heading text-foreground font-semibold text-lg">
            No events yet
          </p>
          <p className="text-muted-foreground text-sm mt-2 max-w-xs">
            Add your first event using the button above to begin your timeline
            roadmap.
          </p>
        </motion.div>
      )}

      {/* Event nodes */}
      {!isLoading && !isError && sorted.length > 0 && (
        <div className="space-y-0">
          {sorted.map((event, index) => (
            <EventNode
              key={event.id.toString()}
              event={event}
              index={index}
              isLast={index === sorted.length - 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              isUpdatingStatus={isUpdatingStatus}
            />
          ))}
        </div>
      )}
    </section>
  );
}
