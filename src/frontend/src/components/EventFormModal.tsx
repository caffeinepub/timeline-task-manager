import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { type Event, EventStatus } from "../hooks/useQueries";

interface EventFormData {
  title: string;
  description: string;
  scheduledTime: string;
  assignedTo: string;
  email: string;
  phone: string;
  comment: string;
  status: EventStatus;
}

const defaultForm: EventFormData = {
  title: "",
  description: "",
  scheduledTime: "",
  assignedTo: "",
  email: "",
  phone: "",
  comment: "",
  status: EventStatus.waiting,
};

interface EventFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: EventFormData) => Promise<void>;
  editEvent?: Event | null;
  isSubmitting: boolean;
}

export function EventFormModal({
  open,
  onOpenChange,
  onSubmit,
  editEvent,
  isSubmitting,
}: EventFormModalProps) {
  const [form, setForm] = useState<EventFormData>(defaultForm);

  useEffect(() => {
    if (editEvent) {
      // Convert ISO to datetime-local format
      let scheduledTime = editEvent.scheduledTime;
      // Ensure it's in datetime-local format (YYYY-MM-DDTHH:MM)
      if (scheduledTime && scheduledTime.length > 16) {
        scheduledTime = scheduledTime.slice(0, 16);
      }
      setForm({
        title: editEvent.title,
        description: editEvent.description,
        scheduledTime,
        assignedTo: editEvent.assignedTo,
        email: editEvent.email,
        phone: editEvent.phone,
        comment: editEvent.comment,
        status: editEvent.status,
      });
    } else {
      setForm(defaultForm);
    }
  }, [editEvent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  const isEdit = !!editEvent;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="add_event.dialog"
        className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-border text-foreground shadow-xl"
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-foreground">
            {isEdit ? "Edit Event" : "Add New Event"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label
              htmlFor="evt-title"
              className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
            >
              Title <span className="text-status-failed">*</span>
            </Label>
            <Input
              id="evt-title"
              data-ocid="add_event.title.input"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Project kickoff meeting"
              required
              className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label
              htmlFor="evt-desc"
              className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
            >
              Description
            </Label>
            <Textarea
              id="evt-desc"
              data-ocid="add_event.description.textarea"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Detailed description of the event or task..."
              rows={3}
              className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary resize-none"
            />
          </div>

          {/* Scheduled Time */}
          <div className="space-y-1.5">
            <Label
              htmlFor="evt-time"
              className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
            >
              Scheduled Time <span className="text-status-failed">*</span>
            </Label>
            <Input
              id="evt-time"
              data-ocid="add_event.scheduled_time.input"
              type="datetime-local"
              value={form.scheduledTime}
              onChange={(e) =>
                setForm((p) => ({ ...p, scheduledTime: e.target.value }))
              }
              required
              className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary font-mono text-sm [color-scheme:light]"
            />
          </div>

          {/* Assigned To */}
          <div className="space-y-1.5">
            <Label
              htmlFor="evt-assigned"
              className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
            >
              Assigned To
            </Label>
            <Input
              id="evt-assigned"
              data-ocid="add_event.assigned_to.input"
              value={form.assignedTo}
              onChange={(e) =>
                setForm((p) => ({ ...p, assignedTo: e.target.value }))
              }
              placeholder="Person name or ID (e.g. USR-001)"
              className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary"
            />
          </div>

          {/* Email + Phone row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="evt-email"
                className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
              >
                Email
              </Label>
              <Input
                id="evt-email"
                data-ocid="add_event.email.input"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="assignee@company.com"
                className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="evt-phone"
                className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
              >
                Phone
              </Label>
              <Input
                id="evt-phone"
                data-ocid="add_event.phone.input"
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+1 (555) 000-0000"
                className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary"
              />
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label
              htmlFor="evt-comment"
              className="text-muted-foreground text-xs uppercase tracking-widest font-mono"
            >
              Comment / Notes
            </Label>
            <Textarea
              id="evt-comment"
              data-ocid="add_event.comment.textarea"
              value={form.comment}
              onChange={(e) =>
                setForm((p) => ({ ...p, comment: e.target.value }))
              }
              placeholder="Additional notes or commitment details..."
              rows={2}
              className="bg-white border-border focus-visible:ring-primary/50 focus-visible:border-primary resize-none"
            />
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label className="text-muted-foreground text-xs uppercase tracking-widest font-mono">
              Status
            </Label>
            <Select
              value={form.status}
              onValueChange={(v) =>
                setForm((p) => ({ ...p, status: v as EventStatus }))
              }
            >
              <SelectTrigger
                data-ocid="add_event.status.select"
                className="bg-white border-border focus:ring-primary/50"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white border-border">
                <SelectItem
                  value={EventStatus.starting}
                  className="focus:bg-accent"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-starting inline-block" />
                    Starting
                  </span>
                </SelectItem>
                <SelectItem
                  value={EventStatus.waiting}
                  className="focus:bg-accent"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-waiting inline-block" />
                    Waiting
                  </span>
                </SelectItem>
                <SelectItem
                  value={EventStatus.reprocess}
                  className="focus:bg-accent"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-reprocess inline-block" />
                    Reprocess
                  </span>
                </SelectItem>
                <SelectItem
                  value={EventStatus.failed}
                  className="focus:bg-accent"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-failed inline-block" />
                    Failed
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-muted-foreground hover:text-foreground hover:bg-accent"
              data-ocid="add_event.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              data-ocid="add_event.submit_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEdit ? "Saving..." : "Adding..."}
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Add Event"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
