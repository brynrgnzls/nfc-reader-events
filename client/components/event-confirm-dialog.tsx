"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { ServerEvent } from "@/hooks/useEvents";

interface EventConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Partial<ServerEvent>) => void;
  eventData: Partial<ServerEvent> | null;
}

export default function EventConfirmDialog({
  open,
  onOpenChange,
  onSubmit,
  eventData,
}: EventConfirmDialogProps) {
  const handleConfirm = () => {
    if (eventData) onSubmit(eventData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Include Event in APIs</DialogTitle>
          <DialogDescription>
            Do you want this event to be included in the APIs?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>Include</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
