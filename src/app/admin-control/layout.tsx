import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { Navbar } from '@/components/layout/Navbar'
import { AdminRoleGate } from '@/components/admin/AdminRoleGate'
import { ErrorBoundary } from '@/components/ui/error-boundary'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <AdminRoleGate>
        <div className="h-screen bg-surface-primary overflow-hidden">
          <Navbar />
          <div className="flex h-full pt-16">
            <AdminSidebar />
            <main className="flex-1 p-6 overflow-y-auto">{children}</main>
          </div>
        </div>
      </AdminRoleGate>
    </ErrorBoundary>
  )
}
