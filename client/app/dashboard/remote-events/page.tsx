"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import EventConfirmDialog from "@/components/event-confirm-dialog";
import EventSettingsDialog from "@/components/event-settings-dialog";
import useEvents, { ServerEvent } from "@/hooks/useEvents";
import { RefreshCw, Settings, Plus, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

export default function EventsPage() {
  const { toast } = useToast();
  const { remoteEvents, events, fetchRemoteEvents, createEvent, loading } =
    useEvents();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] =
    useState<Partial<ServerEvent> | null>(null);
  const [viewEvent, setViewEvent] = useState<ServerEvent | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredEvents = useMemo(() => {
    const filtered = remoteEvents.filter((event) => {
      const matchesSearch =
        (event.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.venue ?? "").toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });

    return filtered.map((event) => {
      const isAlreadyAdded = events.some((e) => e.uuid === event.uuid);
      return { ...event, isAlreadyAdded };
    });
  }, [remoteEvents, searchTerm, events]);

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredEvents.slice(start, start + itemsPerPage);
  }, [filteredEvents, currentPage]);

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  useEffect(() => {
    fetchRemoteEvents();
  }, []);

  const handleAddEvent = async (data: Partial<ServerEvent>) => {
    try {
      await createEvent(data);
      toast({ title: "Success", description: "Event added successfully" });
      setShowDialog(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to add event",
      });
    }
  };

  const handleAddClick = (event: ServerEvent) => {
    console.log("event", event);
    setSelectedEvent(event);
    setShowDialog(true);
  };

  const handleRefresh = async () => {
    try {
      await fetchRemoteEvents();
      setCurrentPage(1);
      toast({
        title: "Refreshed",
        description: "Events reloaded successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to refresh events",
      });
    }
  };

  return (
    <div className="p-8">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Events</h1>
        <p className="text-slate-600 mt-2">Manage your events</p>
      </motion.div>

      <motion.div
        className="bg-white rounded-lg border border-slate-200 p-6 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <Input
              placeholder="Search by Name or URL..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="max-w-sm"
            />
          </div>
          <div className="flex gap-2">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                title="Refresh events"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowSettingsDialog(true)}
                title="Configure events"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="bg-white rounded-lg border border-slate-200 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Scanning Date</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedEvents.map((event, index) => (
              <motion.tr
                key={event.uuid}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{
                  backgroundColor: event.isAlreadyAdded
                    ? undefined
                    : "rgba(0, 0, 0, 0.02)",
                }}
                className={
                  event.isAlreadyAdded
                    ? "bg-green-50 border-l-4 border-green-400"
                    : ""
                }
              >
                <TableCell className="font-medium">{event.name}</TableCell>
                <TableCell className="text-sm text-slate-600 max-w-xs truncate">
                  {event.description ?? "-"}
                </TableCell>
                <TableCell className="text-sm text-slate-600">
                  <div className="flex flex-col">
                    <span>
                      <b>Start:</b> {event.scanning_start ?? "-"}
                    </span>
                    <span>
                      <b>End:</b> {event.scanning_end ?? "-"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 items-center">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setViewEvent(event)}
                      title="View details"
                      className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleAddClick(event)}
                      title={
                        event.isAlreadyAdded ? "Already added" : "Add event"
                      }
                      className="h-8 w-8 text-green-600 hover:bg-green-50"
                      disabled={event.isAlreadyAdded}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    {event.isAlreadyAdded && (
                      <span className="ml-1 px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs font-medium">
                        Added
                      </span>
                    )}
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </motion.div>

      <motion.div
        className="mt-6 flex items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="text-sm text-slate-600">
          Showing{" "}
          {paginatedEvents.length > 0
            ? (currentPage - 1) * itemsPerPage + 1
            : 0}{" "}
          to {Math.min(currentPage * itemsPerPage, filteredEvents.length)} of{" "}
          {filteredEvents.length} items
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <motion.div
                key={page}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              </motion.div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setCurrentPage(Math.min(totalPages, currentPage + 1))
            }
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </motion.div>

      {selectedEvent && (
        <EventConfirmDialog
          open={showDialog}
          onOpenChange={setShowDialog}
          onSubmit={handleAddEvent}
          eventData={selectedEvent}
        />
      )}

      <Dialog
        open={!!viewEvent}
        onOpenChange={(open) => !open && setViewEvent(null)}
      >
        <DialogContent showCloseButton>
          <DialogHeader>
            <DialogTitle>{viewEvent?.name}</DialogTitle>
            {viewEvent?.description && (
              <DialogDescription>{viewEvent.description}</DialogDescription>
            )}
          </DialogHeader>
          <div className="space-y-2 text-sm text-slate-700 max-h-[60vh] overflow-y-auto">
            {viewEvent &&
              Object.entries(viewEvent)
                .filter(
                  ([key, value]) =>
                    value !== null &&
                    value !== undefined &&
                    key !== "updated_at" &&
                    key !== "deleted_at" &&
                    key !== "name" &&
                    key !== "description"
                )
                .map(([key, value]) => (
                  <div key={key} className="flex gap-2">
                    <span className="font-semibold capitalize min-w-[140px]">
                      {key.replace(/_/g, " ")}:
                    </span>
                    <span className="break-all">
                      {typeof value === "boolean"
                        ? value
                          ? "Yes"
                          : "No"
                        : String(value)}
                    </span>
                  </div>
                ))}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EventSettingsDialog
        open={showSettingsDialog}
        onOpenChange={setShowSettingsDialog}
      />
    </div>
  );
}
