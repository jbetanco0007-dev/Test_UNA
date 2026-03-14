import { motion } from 'framer-motion'
import { GraduationCap } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-[#11141b] p-10 shadow-2xl"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="rounded-2xl bg-blue-600/10 p-4">
            <GraduationCap className="text-blue-500" size={34} />
          </div>

          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-tight">
              UNA <span className="text-blue-500">Digital</span>
            </h1>
            <p className="text-slate-400 mt-1">
              Base inicial del proyecto lista
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0a0c10] p-6 space-y-3">
          <p className="text-sm text-slate-300">
            Stack configurado correctamente:
          </p>

          <div className="flex flex-wrap gap-3">
            {[
              'React',
              'Vite',
              'Tailwind CSS',
              'Framer Motion',
              'Lucide React',
              'Supabase',
            ].map((item) => (
              <span
                key={item}
                className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default App