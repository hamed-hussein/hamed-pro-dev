import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { MobileTabBar } from '@/components/layout/MobileTabBar'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-16">{children}</main>
      <Footer />
      {/* Phone navigation — reserves its own space so nothing hides behind it */}
      <div className="pb-tabbar md:hidden" aria-hidden />
      <MobileTabBar />
    </div>
  )
}
