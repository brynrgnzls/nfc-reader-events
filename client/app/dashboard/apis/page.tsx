"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import ApiFormDialog from "@/components/api-form-dialog";
import useApi from "@/hooks/useApi";
import { Pencil, Trash2 } from "lucide-react";
import type { Api } from "@/lib/types";

export default function ApisPage() {
  const { toast } = useToast();
  const { createApi, deleteApi, updateLocalApi, apis: listApis } = useApi();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortBy, setSortBy] = useState<"name" | "created">("name");
  const [showDialog, setShowDialog] = useState(false);
  const [editingApi, setEditingApi] = useState<Api | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredApis = useMemo(() => {
    return listApis
      .filter((api) => {
        const matchesSearch =
          api.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          api.url.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus =
          filterStatus === "all" ||
          (filterStatus === "active" && api.isActive) ||
          (filterStatus === "inactive" && !api.isActive);
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return a.name.localeCompare(b.name);
        }
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [listApis, searchTerm, filterStatus, sortBy]);

  const paginatedApis = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredApis.slice(start, start + itemsPerPage);
  }, [filteredApis, currentPage]);

  const totalPages = Math.ceil(filteredApis.length / itemsPerPage);

  const handleAddApi = async (
    data: Omit<Api, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      if (editingApi) {
        updateLocalApi(editingApi.id, data as Partial<Api>);
        toast({ title: "Success", description: "API updated successfully" });
      } else {
        await createApi({ ...data });
        toast({ title: "Success", description: "API added successfully" });
      }
      setShowDialog(false);
      setEditingApi(null);
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not save API",
        variant: "destructive",
      });
    }
  };

  const handleDeleteApi = async (id: string) => {
    try {
      await deleteApi(id);
      toast({ title: "Success", description: "API deleted successfully" });
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not delete API",
        variant: "destructive",
      });
    }
  };

  const handleEditApi = (api: Api) => {
    setEditingApi(api);
    setShowDialog(true);
  };

  return (
    <div className="p-8">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">APIs</h1>
        <p className="text-slate-600 mt-2">Manage your API endpoints</p>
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
              placeholder="Search by URL or Name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="max-w-sm"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={filterStatus}
              onValueChange={(value: any) => setFilterStatus(value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={sortBy}
              onValueChange={(value: any) => setSortBy(value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Sort by Name</SelectItem>
                <SelectItem value="created">Sort by Date</SelectItem>
              </SelectContent>
            </Select>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button onClick={() => setShowDialog(true)}>Add API</Button>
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
              <TableHead>URL</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedApis.map((api, index) => (
              <motion.tr
                key={api.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.02)" }}
              >
                <TableCell className="font-medium">{api.name}</TableCell>
                <TableCell className="text-sm text-slate-600">
                  {api.url}
                </TableCell>
                <TableCell className="text-sm text-slate-600">
                  {api.description}
                </TableCell>
                <TableCell className="text-sm">
                  {api.startDate
                    ? new Date(api.startDate).toLocaleDateString()
                    : "N/A"}
                </TableCell>
                <TableCell className="text-sm">
                  {api.endDate
                    ? new Date(api.endDate).toLocaleDateString()
                    : "N/A"}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      api.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {api.isActive ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell className="text-sm">
                  {new Date(api.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                        onClick={() => handleEditApi(api)}
                        title="Edit API"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-600 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteApi(api.id)}
                        title="Delete API"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </motion.div>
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
          {paginatedApis.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}{" "}
          to {Math.min(currentPage * itemsPerPage, filteredApis.length)} of{" "}
          {filteredApis.length} items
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

      <ApiFormDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        onSubmit={handleAddApi}
        initialData={editingApi || undefined}
      />
    </div>
  );
}
