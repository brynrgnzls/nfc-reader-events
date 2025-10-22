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
import useEvents from "@/hooks/useEvents";
import { RefreshCw, Settings, Plus } from "lucide-react";
import type { ServerEvent } from "@/hooks/useEvents";

export default function EventsPage() {
  const { toast } = useToast();
  const { events, fetchEvents, createEvent, updateEvent, deleteEvent, loading } = useEvents();
  const [searchTerm, setSearchTerm] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Partial<ServerEvent> | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        (event.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.venue ?? "").toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [events, searchTerm]);

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredEvents.slice(start, start + itemsPerPage);
  }, [filteredEvents, currentPage]);

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  const handleAddEvent = async (data: Partial<ServerEvent>) => {
    try {
      await createEvent(data);
      toast({ title: "Success", description: "Event added successfully" });
      setShowDialog(false);
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Failed to add event" });
    }
  };

  const handleAddClick = (event: ServerEvent) => {
    setSelectedEvent({
      name: event.name,
      description: event.description,
      venue: event.venue,
      date_from: event.date_from,
    });
    setShowDialog(true);
  };

  const handleRefresh = async () => {
    try {
      await fetchEvents();
      setCurrentPage(1);
      toast({
        title: "Refreshed",
        description: "Events reloaded successfully",
      });
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Failed to refresh events" });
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
              <TableHead>UUID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Date From</TableHead>
              <TableHead className="w-12">Venue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedEvents.map((event, index) => (
              <motion.tr
                key={event.uuid}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.02)" }}
              >
                <TableCell className="font-medium">{event.uuid}</TableCell>
                <TableCell className="text-sm text-slate-600">{event.name}</TableCell>
                <TableCell className="text-sm text-slate-600">{event.description}</TableCell>
                <TableCell className="text-sm text-slate-600">{event.date_from ?? "-"}</TableCell>
                <TableCell>
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleAddClick(event)}
                      title="Open"
                      className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </motion.div>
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

      <EventSettingsDialog
        open={showSettingsDialog}
        onOpenChange={setShowSettingsDialog}
      />
    </div>
  );
}
