import { Skeleton } from "@/components/ui/skeleton";
import { CalendarX } from "lucide-react";
import { motion } from "motion/react";
import type { Event, EventStatus } from "../hooks/useQueries";
import { EventStatus as ES } from "../hooks/useQueries";
import { STATUS_CONFIG } from "./EventNode";
import { SnakeEventCard } from "./SnakeEventCard";

// ─── Layout constants ─────────────────────────────────────────────────────────
const EVENTS_PER_ROW = 4;
const DOT_SIZE = 36; // px – diameter of the status dot
const H_LINE_H = 3; // px – thickness of horizontal track
const CARD_ZONE = 280; // px – vertical space reserved for a card + its stem
const COL_WIDTH = 208; // px – each event column width (matches card w-52 = 208px)
const H_GAP = 52; // px – horizontal gap between columns (where the line lives)

// Total row height = CARD_ZONE (above) + DOT_SIZE + CARD_ZONE (below)
const ROW_H = CARD_ZONE + DOT_SIZE + CARD_ZONE;
// Y position of the dot center (measured from row top)
const DOT_CENTER_Y = CARD_ZONE + DOT_SIZE / 2;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function sortByScheduledTime(events: Event[]): Event[] {
  return [...events].sort((a, b) => {
    const da = new Date(a.scheduledTime).getTime();
    const db = new Date(b.scheduledTime).getTime();
    if (Number.isNaN(da) || Number.isNaN(db)) return 0;
    return da - db;
  });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

/** The glowing circular status dot */
function TrackDot({
  event,
  globalIndex,
}: { event: Event; globalIndex: number }) {
  const cfg = STATUS_CONFIG[event.status] ?? STATUS_CONFIG[ES.waiting];
  return (
    <motion.div
      className={`relative rounded-full border-2 flex items-center justify-center ${cfg.bgClass} ${cfg.glowClass} ${cfg.borderColor}`}
      style={{ width: DOT_SIZE, height: DOT_SIZE, flexShrink: 0 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        delay: globalIndex * 0.07 + 0.15,
        duration: 0.35,
        type: "spring",
        stiffness: 280,
        damping: 22,
      }}
    >
      {event.status === ES.starting && (
        <motion.span
          className={`absolute inset-0 rounded-full ${cfg.bgClass} opacity-40`}
          animate={{ scale: [1, 1.75, 1], opacity: [0.4, 0, 0.4] }}
          transition={{
            duration: 2.2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      )}
      <span className="w-3 h-3 rounded-full bg-white opacity-95 shadow-sm" />
    </motion.div>
  );
}

/** Curved arc connector joining two rows. Sits to the right of even rows, left of odd rows. */
function RowConnector({
  rowIndex,
  "data-ocid": dataOcid,
}: {
  rowIndex: number;
  "data-ocid": string;
}) {
  const endsRight = rowIndex % 2 === 0; // even row ends on right → curve opens left
  const R = 44; // arc radius (px)
  const arcW = R;
  const arcH = CARD_ZONE * 2 + DOT_SIZE; // spans full vertical gap between the two track lines

  return (
    <div
      data-ocid={dataOcid}
      style={{
        position: "absolute",
        // Position at the end of the row
        ...(endsRight ? { right: -arcW } : { left: -arcW }),
        top: DOT_CENTER_Y - DOT_SIZE / 2,
        width: arcW,
        height: arcH,
        pointerEvents: "none",
      }}
    >
      <svg
        width={arcW}
        height={arcH}
        viewBox={`0 0 ${arcW} ${arcH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
        aria-label="Row connector arc"
        role="img"
      >
        {endsRight ? (
          // Right-side arc: from top-left corner, curves right and comes back to bottom-left
          <path
            d={`M 0 ${DOT_SIZE / 2} Q ${arcW} ${DOT_SIZE / 2} ${arcW} ${arcH / 2} Q ${arcW} ${arcH - DOT_SIZE / 2} 0 ${arcH - DOT_SIZE / 2}`}
            stroke="oklch(0.45 0.18 255 / 0.4)"
            strokeWidth={H_LINE_H}
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          // Left-side arc: mirror
          <path
            d={`M ${arcW} ${DOT_SIZE / 2} Q 0 ${DOT_SIZE / 2} 0 ${arcH / 2} Q 0 ${arcH - DOT_SIZE / 2} ${arcW} ${arcH - DOT_SIZE / 2}`}
            stroke="oklch(0.45 0.18 255 / 0.4)"
            strokeWidth={H_LINE_H}
            strokeLinecap="round"
            fill="none"
          />
        )}
      </svg>
    </div>
  );
}

// ─── Types ───────────────────────────────────────────────────────────────────
interface SnakeTimelineProps {
  events: Event[];
  isLoading: boolean;
  isError: boolean;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
  onStatusChange: (id: bigint, status: EventStatus) => void;
  isUpdatingStatus: boolean;
}

// ─── Main Component ──────────────────────────────────────────────────────────
export function SnakeTimeline({
  events,
  isLoading,
  isError,
  onEdit,
  onDelete,
  onStatusChange,
  isUpdatingStatus,
}: SnakeTimelineProps) {
  const sorted = sortByScheduledTime(events);
  const rows = chunkArray(sorted, EVENTS_PER_ROW);

  // ── Loading ──
  if (isLoading) {
    return (
      <section data-ocid="timeline.section" className="w-full px-4">
        <div
          data-ocid="event.loading_state"
          className="flex flex-col gap-10 py-8"
        >
          {[0, 1].map((rowI) => (
            <div key={rowI} className="flex items-end gap-12">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <Skeleton className="w-52 h-52 rounded-xl bg-primary/8" />
                  <Skeleton className="w-px h-7 bg-primary/10" />
                  <Skeleton className="w-9 h-9 rounded-full bg-primary/8" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    );
  }

  // ── Error ──
  if (isError) {
    return (
      <section data-ocid="timeline.section" className="w-full">
        <div
          data-ocid="event.error_state"
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-4">
            <CalendarX className="w-6 h-6 text-destructive" />
          </div>
          <p className="font-heading text-foreground font-semibold">
            Failed to load events
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            Check your connection and try again.
          </p>
        </div>
      </section>
    );
  }

  // ── Empty ──
  if (sorted.length === 0) {
    return (
      <section data-ocid="timeline.section" className="w-full">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="relative mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <CalendarX className="w-8 h-8 text-primary/60" />
            </div>
            <div
              className="absolute inset-0 rounded-full blur-xl opacity-30"
              style={{ background: "oklch(0.45 0.18 255)" }}
            />
          </div>
          <p className="font-heading text-foreground font-semibold text-lg">
            No events yet
          </p>
          <p className="text-muted-foreground text-sm mt-2 max-w-xs">
            Add your first event to begin your timeline roadmap.
          </p>
        </motion.div>
      </section>
    );
  }

  return (
    <section
      data-ocid="timeline.section"
      className="w-full overflow-x-auto pb-8"
    >
      <div className="px-4" style={{ minWidth: "max-content" }}>
        {rows.map((rowEvents, rowIndex) => {
          const isReversed = rowIndex % 2 === 1;
          const displayEvents = isReversed
            ? [...rowEvents].reverse()
            : rowEvents;
          const isLastRow = rowIndex === rows.length - 1;
          const rowStartGlobalIndex = rowIndex * EVENTS_PER_ROW;
          const rowKey = rowEvents[0]?.id?.toString() ?? String(rowIndex);

          // Map local display index → original sorted global index
          const globalIndices = isReversed
            ? displayEvents.map(
                (_, li) => rowStartGlobalIndex + (rowEvents.length - 1 - li),
              )
            : displayEvents.map((_, li) => rowStartGlobalIndex + li);

          // Row total width = N columns + (N-1) gaps + optional connector
          const numCols = displayEvents.length;
          const rowWidth = numCols * COL_WIDTH + (numCols - 1) * H_GAP;

          return (
            <div
              key={rowKey}
              className="relative"
              style={{ marginBottom: isLastRow ? 0 : 0 }}
            >
              {/* Row marker */}
              <div
                data-ocid={`timeline.row.${rowIndex + 1}`}
                className="relative"
                style={{
                  width: rowWidth,
                  height: ROW_H,
                }}
              >
                {/* ── Horizontal track line ── */}
                {/* Runs at DOT_CENTER_Y from left edge of first dot-center to last dot-center */}
                <div
                  style={{
                    position: "absolute",
                    top: DOT_CENTER_Y - H_LINE_H / 2,
                    left: COL_WIDTH / 2,
                    right: COL_WIDTH / 2,
                    height: H_LINE_H,
                    borderRadius: H_LINE_H / 2,
                    background: isReversed
                      ? "linear-gradient(to left, oklch(0.45 0.18 255 / 0.06), oklch(0.45 0.18 255 / 0.45) 30%, oklch(0.45 0.18 255 / 0.45) 70%, oklch(0.45 0.18 255 / 0.06))"
                      : "linear-gradient(to right, oklch(0.45 0.18 255 / 0.06), oklch(0.45 0.18 255 / 0.45) 30%, oklch(0.45 0.18 255 / 0.45) 70%, oklch(0.45 0.18 255 / 0.06))",
                    pointerEvents: "none",
                  }}
                />

                {/* ── Event columns ── */}
                {displayEvents.map((event, localIndex) => {
                  const globalIndex = globalIndices[localIndex];
                  const isAbove = globalIndex % 2 === 0;
                  const xLeft = localIndex * (COL_WIDTH + H_GAP);

                  return (
                    <div
                      key={event.id.toString()}
                      style={{
                        position: "absolute",
                        left: xLeft,
                        top: 0,
                        width: COL_WIDTH,
                        height: ROW_H,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      {/* Above card zone */}
                      <div
                        style={{
                          height: CARD_ZONE,
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "flex-end",
                        }}
                      >
                        {isAbove && (
                          <SnakeEventCard
                            event={event}
                            globalIndex={globalIndex}
                            isAbove={true}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onStatusChange={onStatusChange}
                            isUpdatingStatus={isUpdatingStatus}
                          />
                        )}
                      </div>

                      {/* Dot */}
                      <TrackDot event={event} globalIndex={globalIndex} />

                      {/* Below card zone */}
                      <div
                        style={{
                          height: CARD_ZONE,
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "flex-start",
                        }}
                      >
                        {!isAbove && (
                          <SnakeEventCard
                            event={event}
                            globalIndex={globalIndex}
                            isAbove={false}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onStatusChange={onStatusChange}
                            isUpdatingStatus={isUpdatingStatus}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* ── Curved row connector ── */}
                {!isLastRow && (
                  <RowConnector
                    rowIndex={rowIndex}
                    data-ocid={`timeline.connector.${rowIndex + 1}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
