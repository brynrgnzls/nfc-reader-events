"use client";

import { useState, useMemo } from "react";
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
import { RefreshCw, Settings, Plus, Eye, Trash2 } from "lucide-react";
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
  const { events, deleteEvent, loading } = useEvents();
  const [searchTerm, setSearchTerm] = useState("");

  const [viewEvent, setViewEvent] = useState<ServerEvent | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedDeleteEvent, setSelectedDeleteEvent] =
    useState<ServerEvent | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        (event.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.venue ?? "").toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [searchTerm, events]);

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredEvents.slice(start, start + itemsPerPage);
  }, [filteredEvents, currentPage]);

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  const handleDelete = async (uuid: string) => {
    const res = await deleteEvent(uuid);

    if (res) {
      toast({
        title: "Event deleted",
        description: "The event has been successfully deleted.",
        variant: "default",
      });
    } else {
      toast({
        title: "Error",
        description: "There was an error deleting the event.",
        variant: "destructive",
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
            {paginatedEvents.map((event: ServerEvent, index: number) => {
              // Parse scanning_start and scanning_end as Date
              const now = new Date();
              const start = event.scanning_start
                ? new Date(event.scanning_start)
                : null;
              const end = event.scanning_end
                ? new Date(event.scanning_end)
                : null;
              let status: "upcoming" | "current" | "lapsed" = "upcoming";
              if (start && end) {
                if (now < start) status = "upcoming";
                else if (now >= start && now <= end) status = "current";
                else if (now > end) status = "lapsed";
              }
              return (
                <motion.tr
                  key={event.uuid}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.02)" }}
                  className={
                    status === "current"
                      ? "bg-blue-50 border-l-4 border-blue-400"
                      : status === "lapsed"
                      ? "bg-gray-100 border-l-4 border-gray-400"
                      : "bg-green-50 border-l-4 border-green-400"
                  }
                >
                  <TableCell className="font-medium flex items-center gap-2">
                    {event.name}
                    {status === "upcoming" && (
                      <span className="px-2 py-0.5 rounded bg-green-200 text-green-800 text-xs font-semibold">
                        Upcoming
                      </span>
                    )}
                    {status === "current" && (
                      <span className="px-2 py-0.5 rounded bg-blue-200 text-blue-800 text-xs font-semibold">
                        Current
                      </span>
                    )}
                    {status === "lapsed" && (
                      <span className="px-2 py-0.5 rounded bg-gray-300 text-gray-800 text-xs font-semibold">
                        Lapsed
                      </span>
                    )}
                  </TableCell>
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
                        variant="outline"
                        size="icon"
                        title="Delete event"
                        className="h-8 w-8 text-red-600 hover:bg-red-50"
                        onClick={() => {
                          setSelectedDeleteEvent(event);
                          setShowDeleteDialog(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                  {/* Delete confirmation dialog */}
                  <Dialog
                    open={showDeleteDialog}
                    onOpenChange={setShowDeleteDialog}
                  >
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Event</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to delete{" "}
                          <b>{selectedDeleteEvent?.name}</b>? This action cannot
                          be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setShowDeleteDialog(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => {
                            handleDelete(event.uuid);
                            setShowDeleteDialog(false);
                          }}
                        >
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </motion.tr>
              );
            })}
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

      {/* Configure button and dialog removed as requested */}
    </div>
  );
}
