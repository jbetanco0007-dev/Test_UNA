import { GraduationCap } from 'lucide-react'

function DashboardLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white">
      <header className="border-b border-slate-800 bg-[#11141b]">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-5">
          <div className="rounded-2xl bg-blue-600/10 p-3">
            <GraduationCap className="text-blue-500" size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-black uppercase italic tracking-tight">
              {title}
            </h1>
            {subtitle && <p className="text-slate-400">{subtitle}</p>}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  )
}

export default DashboardLayout