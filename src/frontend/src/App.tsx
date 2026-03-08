import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Activity, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DeleteConfirmDialog } from "./components/DeleteConfirmDialog";
import { EventFormModal } from "./components/EventFormModal";
import { LiveClock } from "./components/LiveClock";
import { SnakeTimeline } from "./components/SnakeTimeline";
import { StatusLegend } from "./components/StatusLegend";
import {
  type AddEventInput,
  type Event,
  type EventStatus,
  useAddEvent,
  useDeleteEvent,
  useEvents,
  useInitializeSeedData,
  useUpdateEvent,
  useUpdateEventStatus,
} from "./hooks/useQueries";

export default function App() {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  // Data hooks
  const { data: events = [], isLoading, isError } = useEvents();
  const initSeed = useInitializeSeedData();
  const addEvent = useAddEvent();
  const updateEvent = useUpdateEvent();
  const updateStatus = useUpdateEventStatus();
  const deleteEvent = useDeleteEvent();

  // Seed data on first load
  const seeded = useRef(false);
  const initSeedMutate = initSeed.mutate;
  useEffect(() => {
    if (!seeded.current && !isLoading && events.length === 0 && !isError) {
      seeded.current = true;
      initSeedMutate();
    }
  }, [isLoading, events.length, isError, initSeedMutate]);

  const handleAddSubmit = async (data: AddEventInput) => {
    await addEvent.mutateAsync(data);
    setAddModalOpen(false);
  };

  const handleEditSubmit = async (data: AddEventInput) => {
    if (!editEvent) return;
    await updateEvent.mutateAsync({ id: editEvent.id, ...data });
    setEditEvent(null);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteEvent.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleStatusChange = (id: bigint, status: EventStatus) => {
    updateStatus.mutate({ id, status });
  };

  const currentYear = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined"
      ? encodeURIComponent(window.location.hostname)
      : "";

  return (
    <div className="min-h-screen bg-background relative">
      {/* Subtle dot-grid background */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-dots opacity-60" />

      {/* Soft blue ambient top glow */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-60 z-50 pointer-events-none" />

      {/* Main content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border bg-white/90 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2.5"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Activity className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-foreground text-sm sm:text-base leading-tight">
                  Timeline Tracker
                </h1>
                <p className="text-muted-foreground text-[10px] font-mono tracking-wider uppercase hidden sm:block">
                  Mission Roadmap
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Button
                data-ocid="add_event.open_modal_button"
                onClick={() => setAddModalOpen(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-1.5 h-9 text-sm shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Event</span>
                <span className="sm:hidden">Add</span>
              </Button>
            </motion.div>
          </div>
        </header>

        {/* Main */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Live Clock */}
          <LiveClock />

          {/* Divider + Legend */}
          <div className="flex flex-col items-center gap-4 mb-10">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            <StatusLegend />
            <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
          </div>

          {/* Section label */}
          <div className="flex items-center gap-4 mb-6 px-4">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-primary/15" />
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground whitespace-nowrap">
              Event Timeline — {events.length} item
              {events.length !== 1 ? "s" : ""}
            </span>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-primary/15" />
          </div>

          {/* Snake Timeline */}
          <SnakeTimeline
            events={events}
            isLoading={isLoading || initSeed.isPending}
            isError={isError}
            onEdit={(event) => setEditEvent(event)}
            onDelete={(event) => setDeleteTarget(event)}
            onStatusChange={handleStatusChange}
            isUpdatingStatus={updateStatus.isPending}
          />

          {/* Footer */}
          <footer className="mt-20 mb-8 text-center">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent mb-6" />
            <p className="text-muted-foreground text-xs font-mono">
              © {currentYear}. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline underline-offset-2"
              >
                caffeine.ai
              </a>
            </p>
          </footer>
        </main>
      </div>

      {/* Modals */}
      <EventFormModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        onSubmit={handleAddSubmit}
        isSubmitting={addEvent.isPending}
      />

      <EventFormModal
        open={!!editEvent}
        onOpenChange={(open) => {
          if (!open) setEditEvent(null);
        }}
        onSubmit={handleEditSubmit}
        editEvent={editEvent}
        isSubmitting={updateEvent.isPending}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={handleDeleteConfirm}
        eventTitle={deleteTarget?.title}
      />

      <Toaster
        theme="light"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "oklch(1.0 0.0 0)",
            border: "1px solid oklch(0.88 0.03 240)",
            color: "oklch(0.2 0.04 255)",
            fontFamily: '"Plus Jakarta Sans", sans-serif',
          },
        }}
      />
    </div>
  );
}
