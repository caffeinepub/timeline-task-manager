import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Event {
    id: bigint;
    status: EventStatus;
    title: string;
    assignedTo: string;
    scheduledTime: string;
    createdAt: bigint;
    description: string;
    email: string;
    comment: string;
    phone: string;
}
export enum EventStatus {
    starting = "starting",
    reprocess = "reprocess",
    waiting = "waiting",
    failed = "failed"
}
export interface backendInterface {
    addEvent(title: string, description: string, scheduledTime: string, assignedTo: string, comment: string, email: string, phone: string, status: EventStatus): Promise<bigint>;
    deleteEvent(id: bigint): Promise<void>;
    getEvents(): Promise<Array<Event>>;
    initializeSeedData(): Promise<void>;
    updateEvent(id: bigint, title: string, description: string, scheduledTime: string, assignedTo: string, comment: string, email: string, phone: string, status: EventStatus): Promise<void>;
    updateEventStatus(id: bigint, newStatus: EventStatus): Promise<void>;
}
