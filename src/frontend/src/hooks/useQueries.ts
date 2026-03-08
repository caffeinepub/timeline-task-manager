import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { type Event, EventStatus } from "../backend.d";
import { useActor } from "./useActor";

export type { Event };
export { EventStatus };

export function useEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useInitializeSeedData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      await actor.initializeSeedData();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export interface AddEventInput {
  title: string;
  description: string;
  scheduledTime: string;
  assignedTo: string;
  comment: string;
  email: string;
  phone: string;
  status: EventStatus;
}

export function useAddEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddEventInput) => {
      if (!actor) throw new Error("No actor");
      return actor.addEvent(
        input.title,
        input.description,
        input.scheduledTime,
        input.assignedTo,
        input.comment,
        input.email,
        input.phone,
        input.status,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event added successfully");
    },
    onError: () => {
      toast.error("Failed to add event");
    },
  });
}

export interface UpdateEventInput extends AddEventInput {
  id: bigint;
}

export function useUpdateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateEventInput) => {
      if (!actor) throw new Error("No actor");
      return actor.updateEvent(
        input.id,
        input.title,
        input.description,
        input.scheduledTime,
        input.assignedTo,
        input.comment,
        input.email,
        input.phone,
        input.status,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event updated successfully");
    },
    onError: () => {
      toast.error("Failed to update event");
    },
  });
}

export function useUpdateEventStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: EventStatus }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateEventStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Status updated");
    },
    onError: () => {
      toast.error("Failed to update status");
    },
  });
}

export function useDeleteEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteEvent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event deleted");
    },
    onError: () => {
      toast.error("Failed to delete event");
    },
  });
}
