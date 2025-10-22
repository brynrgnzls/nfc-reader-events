"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useSystem } from "@/hooks/useSystem";

interface EventSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EventSettingsDialog({
  open,
  onOpenChange,
}: EventSettingsDialogProps) {
  const { toast } = useToast();
  const [url, setUrl] = useState("");

  const { upsertSystem, systemInfo, error } = useSystem();

  const handleSubmit = async () => {
    const res = await upsertSystem({ events_list_api: url });

    if (res)
      toast({
        title: "Success",
        description: "Event settings updated successfully",
      });

    setUrl("");
    onOpenChange(false);
  };

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error]);

  useEffect(() => {
    if (systemInfo && open) {
      if (systemInfo.events_list_api) {
        setUrl(systemInfo.events_list_api);
      }
    }
  }, [systemInfo, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <DialogHeader>
            <DialogTitle>Event Settings</DialogTitle>
            <DialogDescription>Configure event URL Fetcher</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="url">Event URL</Label>
              <Input
                id="url"
                placeholder="https://example.com/events"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>

          <DialogFooter>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button onClick={handleSubmit}>Save Settings</Button>
            </motion.div>
          </DialogFooter>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
