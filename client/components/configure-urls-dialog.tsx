"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useSystem } from "@/hooks/useSystem";

interface ConfigureUrlsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ConfigureUrlsDialog({
  open,
  onOpenChange,
}: ConfigureUrlsDialogProps) {
  const { toast } = useToast();
  const [loginUrl, setLoginUrl] = useState("");
  const [eventsUrl, setEventsUrl] = useState("");

  const { getSystem, systemInfo } = useSystem();
  const { patchSystem, error: patchSystemError } = useSystem();

  useEffect(() => {
    if (open) {
      setLoginUrl(localStorage.getItem("login_url") || "");
      setEventsUrl(localStorage.getItem("events_url") || "");
    }
  }, [open]);

  useEffect(() => {
    if (patchSystemError) {
      toast({
        title: "Error",
        description: patchSystemError,
        variant: "destructive",
      });
    }
  }, [patchSystemError]);

  useEffect(() => {
    if (systemInfo && open) {
      if (systemInfo.login_api) {
        setLoginUrl(systemInfo.login_api);
      }
      if (systemInfo.events_list_api) {
        setEventsUrl(systemInfo.events_list_api);
      }
    }
  }, [systemInfo, open]);

  useEffect(() => {
    getSystem();
  }, []);

  const handleSave = () => {
    patchSystem({ events_list_api: eventsUrl, login_api: loginUrl });
    toast({
      title: "Success",
      description: "URLs saved successfully",
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <DialogHeader>
            <DialogTitle>Configure URLs</DialogTitle>
            <DialogDescription>
              Set your login and events URLs
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label htmlFor="login-url" className="text-sm font-medium">
                Login URL
              </label>
              <Input
                id="login-url"
                type="url"
                placeholder="https://example.com/login"
                value={loginUrl}
                onChange={(e) => setLoginUrl(e.target.value)}
              />
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label htmlFor="events-url" className="text-sm font-medium">
                Events URL
              </label>
              <Input
                id="events-url"
                type="url"
                placeholder="https://example.com/events"
                value={eventsUrl}
                onChange={(e) => setEventsUrl(e.target.value)}
              />
            </motion.div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save URLs</Button>
          </DialogFooter>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
