import { Link } from '@tanstack/react-router'
import { PawPrint, LogOut, Menu, X, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

interface DashboardLayoutProps {
  children: React.ReactNode
  userName?: string
}

export function DashboardLayout({ children, userName }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#FDF8F3]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#3D405B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-[#E07A5F] to-[#c96a52] rounded-xl flex items-center justify-center">
                <PawPrint className="w-5 h-5 text-white" />
              </div>
              <span className="font-fraunces text-xl font-semibold text-[#3D405B]">
                Paw Signal
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/admin">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#3D405B]/60 hover:text-[#3D405B] hover:bg-[#3D405B]/5"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              </Link>
              <span className="text-sm text-[#3D405B]/60 font-sans">
                Welcome back{userName ? `, ${userName}` : ''}!
              </span>
              <Link to="/sign-out">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#3D405B]/60 hover:text-[#3D405B] hover:bg-[#3D405B]/5"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign out
                </Button>
              </Link>
            </nav>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#3D405B]"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-[#3D405B]/10"
            >
              <div className="px-4 py-4 space-y-3">
                <p className="text-sm text-[#3D405B]/60 font-sans">
                  Welcome back{userName ? `, ${userName}` : ''}!
                </p>
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-[#3D405B]/60 hover:text-[#3D405B]"
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </Link>
                <Link to="/sign-out" onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-[#3D405B]/60 hover:text-[#3D405B]"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign out
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</main>
    </div>
  )
}
