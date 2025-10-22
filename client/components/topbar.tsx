"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { motion } from "framer-motion"

export default function Topbar() {
  const router = useRouter()

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-900">Dashboard</h2>
      </div>
      <div className="flex items-center gap-4">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              localStorage.removeItem("auth_token")
              router.push("/")
            }}
            title="Logout"
            className="text-slate-600 hover:text-slate-900"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </motion.div>
      </div>
    </header>
  )
}
