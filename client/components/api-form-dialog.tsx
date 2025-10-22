"use client";

import { useState, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import type { Api } from "@/lib/types";
import moment from "moment";
import { useToast } from "@/hooks/use-toast";

interface ApiFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<Api, "id" | "createdAt" | "updatedAt">) => void;
  initialData?: Api;
}

export default function ApiFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
}: ApiFormDialogProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    url: "",
    description: "",
    apiKey: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    isActive: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        url: initialData.url,
        description: initialData.description,
        apiKey: "",
        startDate: initialData.startDate?.split("T")[0] ?? "",
        endDate: initialData.endDate?.split("T")[0] ?? "",
        isActive: initialData.isActive,
      });
    } else {
      setFormData({
        name: "",
        url: "",
        description: "",
        apiKey: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date().toISOString().split("T")[0],
        isActive: true,
      });
    }
  }, [initialData, open]);

  const handleSubmit = () => {
    // Validate dates
    const start = moment(formData.startDate, "YYYY-MM-DD", true);
    const end = moment(formData.endDate, "YYYY-MM-DD", true);

    if (!start.isValid() || !end.isValid()) {
      toast({
        title: "Invalid date",
        description: "Please provide valid start and end dates",
        variant: "destructive",
      });
      return;
    }

    if (end.isBefore(start)) {
      toast({
        title: "Invalid range",
        description: "End date must be the same or after start date",
        variant: "destructive",
      });
      return;
    }

    onSubmit({
      name: formData.name,
      url: formData.url,
      description: formData.description,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      isActive: formData.isActive,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit API" : "Add New API"}</DialogTitle>
          <DialogDescription>
            {initialData
              ? "Update the API details"
              : "Create a new API endpoint"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <Input
              id="name"
              placeholder="API Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="url" className="text-sm font-medium">
              URL
            </label>
            <Input
              id="url"
              placeholder="https://api.example.com"
              value={formData.url}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Input
              id="description"
              placeholder="API Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="apiKey" className="text-sm font-medium">
              API Key <span className="text-slate-500 text-xs">(Optional)</span>
            </label>
            <Input
              id="apiKey"
              placeholder="Enter API key (optional)"
              type="password"
              value={formData.apiKey}
              onChange={(e) =>
                setFormData({ ...formData, apiKey: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="startDate" className="text-sm font-medium">
                Start Date
              </label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="endDate" className="text-sm font-medium">
                End Date
              </label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked as boolean })
              }
            />
            <label
              htmlFor="isActive"
              className="text-sm font-medium cursor-pointer"
            >
              Active
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {initialData ? "Update" : "Add"} API
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
