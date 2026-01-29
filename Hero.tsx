import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { Camera, Sparkles, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#FDF8F3]">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-[#E07A5F]/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#81B29A]/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#F4D35E]/10 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="text-center lg:text-left"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-[#E07A5F]/20 mb-6"
            >
              <Sparkles className="w-4 h-4 text-[#E07A5F]" />
              <span className="text-sm font-medium text-[#3D405B]">
                Understand your pet like never before
              </span>
            </motion.div>

            <h1 className="font-fraunces text-5xl md:text-6xl lg:text-7xl font-semibold text-[#3D405B] leading-[1.1] mb-6">
              What is your pet{' '}
              <span className="text-[#E07A5F] italic">really</span> trying to
              say?
            </h1>

            <p className="text-lg md:text-xl text-[#3D405B]/70 mb-8 max-w-xl mx-auto lg:mx-0 font-sans">
              Upload a photo of your pet's behavior and get instant insights.
              Build a personalized signal guide that helps you understand their
              unique language.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/sign-up">
                <Button
                  size="lg"
                  className="bg-[#E07A5F] hover:bg-[#c96a52] text-white font-medium px-8 py-6 text-lg rounded-full shadow-lg shadow-[#E07A5F]/25 transition-all hover:shadow-xl hover:shadow-[#E07A5F]/30 hover:-translate-y-0.5"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Start Translating
                </Button>
              </Link>
              <Link to="/sign-in">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-[#3D405B]/20 text-[#3D405B] hover:bg-[#3D405B]/5 font-medium px-8 py-6 text-lg rounded-full"
                >
                  I have an account
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
            className="relative"
          >
            <div className="relative aspect-square max-w-md mx-auto">
              {/* Main image container */}
              <div className="absolute inset-4 bg-white rounded-3xl shadow-2xl shadow-[#3D405B]/10 overflow-hidden border border-[#3D405B]/5">
                <img
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop&crop=face"
                  alt="Happy golden retriever"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating signal card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="absolute -right-4 top-1/4 bg-white rounded-2xl p-4 shadow-xl shadow-[#3D405B]/10 border border-[#81B29A]/20"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#81B29A]/20 rounded-full flex items-center justify-center">
                    <Heart className="w-5 h-5 text-[#81B29A]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#3D405B]/60 font-sans">
                      Signal detected
                    </p>
                    <p className="font-fraunces font-semibold text-[#3D405B]">
                      Happy & Relaxed
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Floating confidence badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute -left-4 bottom-1/4 bg-[#E07A5F] text-white rounded-2xl px-4 py-3 shadow-xl"
              >
                <p className="text-xs opacity-80 font-sans">Tail wagging</p>
                <p className="font-fraunces font-semibold text-lg">
                  Excitement!
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
