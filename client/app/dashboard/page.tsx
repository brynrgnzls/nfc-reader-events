"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Database, Smartphone } from "lucide-react";

export default function DashboardPage() {
  const systemHealth = [
    { name: "Database", status: "connected", icon: Database },
    { name: "Card Reader", status: "connected", icon: Smartphone },
    { name: "API Gateway", status: "connected", icon: CheckCircle },
  ];

  const getStatusColor = (status: string) => {
    return status === "connected" ? "text-green-600" : "text-red-600";
  };

  const getStatusBgColor = (status: string) => {
    return status === "connected" ? "bg-green-50" : "bg-red-50";
  };

  return (
    <div className="p-8">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-2">Welcome to your admin dashboard</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          whileHover={{ y: -5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Total APIs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">12</div>
              <p className="text-xs text-slate-600 mt-1">Active APIs</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          whileHover={{ y: -5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Total Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">248</div>
              <p className="text-xs text-slate-600 mt-1">This month</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {systemHealth.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.name}
                    className={`flex items-center gap-3 p-3 rounded-lg ${getStatusBgColor(
                      item.status
                    )}`}
                    whileHover={{ x: 5 }}
                  >
                    <Icon
                      className={`w-4 h-4 ${getStatusColor(item.status)}`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        {item.name}
                      </p>
                      <p className={`text-xs ${getStatusColor(item.status)}`}>
                        {item.status === "connected"
                          ? "Connected"
                          : "Disconnected"}
                      </p>
                    </div>
                    <div
                      className={`w-2 h-2 rounded-full ${
                        item.status === "connected"
                          ? "bg-green-600"
                          : "bg-red-600"
                      }`}
                    />
                  </motion.div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-600">
                <span className="font-medium text-green-600">
                  All systems operational
                </span>{" "}
                - Last checked just now
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
