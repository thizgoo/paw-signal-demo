import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { ArrowRight, PawPrint } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function CTA() {
  return (
    <section className="py-24 bg-[#FDF8F3] relative overflow-hidden">
      {/* Decorative paw prints */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.05 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="absolute"
            style={{
              top: `${20 + Math.random() * 60}%`,
              left: `${10 + Math.random() * 80}%`,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          >
            <PawPrint className="w-16 h-16 text-[#3D405B]" />
          </motion.div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl shadow-[#3D405B]/10 border border-[#3D405B]/5 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 bg-gradient-to-br from-[#E07A5F] to-[#c96a52] rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-[#E07A5F]/30"
          >
            <PawPrint className="w-10 h-10 text-white" />
          </motion.div>

          <h2 className="font-fraunces text-3xl md:text-5xl font-semibold text-[#3D405B] mb-4">
            Ready to speak pet?
          </h2>
          <p className="text-lg text-[#3D405B]/60 max-w-xl mx-auto mb-8 font-sans">
            Join pet parents who are building deeper connections with their
            furry friends through better understanding.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/sign-up">
              <Button
                size="lg"
                className="bg-[#E07A5F] hover:bg-[#c96a52] text-white font-medium px-8 py-6 text-lg rounded-full shadow-lg shadow-[#E07A5F]/25 transition-all hover:shadow-xl hover:shadow-[#E07A5F]/30 hover:-translate-y-0.5 group"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          <p className="text-sm text-[#3D405B]/40 mt-6 font-sans">
            No credit card required • Free during beta
          </p>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl mx-auto px-6 mt-16">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-[#3D405B]/10">
          <div className="flex items-center gap-2">
            <PawPrint className="w-6 h-6 text-[#E07A5F]" />
            <span className="font-fraunces text-xl font-semibold text-[#3D405B]">
              Paw Signal
            </span>
          </div>
          <p className="text-sm text-[#3D405B]/40 font-sans">
            © {new Date().getFullYear()} Paw Signal. Made with 🐾 for pet
            lovers.
          </p>
        </div>
      </div>
    </section>
  )
}
