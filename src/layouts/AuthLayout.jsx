import { motion } from 'framer-motion'
import { GraduationCap } from 'lucide-react'
import Card from '../components/ui/Card'

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-xl"
      >
        <Card className="p-8 md:p-10">
          <div className="mb-8 flex items-center gap-4">
            <div className="rounded-2xl bg-blue-600/10 p-4">
              <GraduationCap className="text-blue-500" size={34} />
            </div>

            <div>
              <h1 className="text-3xl font-black uppercase italic tracking-tight">
                {title}
              </h1>
              <p className="mt-1 text-slate-400">{subtitle}</p>
            </div>
          </div>

          {children}
        </Card>
      </motion.div>
    </div>
  )
}

export default AuthLayout