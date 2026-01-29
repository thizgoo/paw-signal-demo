import { motion } from 'motion/react'
import { Camera, Sparkles, BookOpen } from 'lucide-react'

const steps = [
  {
    icon: Camera,
    title: 'Snap a Photo',
    description:
      'Capture your pet in action — whether they\'re tilting their head, wagging their tail, or giving you "the look."',
    color: '#E07A5F',
    bgColor: '#E07A5F/10',
  },
  {
    icon: Sparkles,
    title: 'Get Instant Analysis',
    description:
      "Our translator decodes their body language and tells you what they're likely feeling or trying to communicate.",
    color: '#81B29A',
    bgColor: '#81B29A/10',
  },
  {
    icon: BookOpen,
    title: 'Build Your Guide',
    description:
      "Save signals, add your own notes, and create a personalized dictionary of your pet's unique language.",
    color: '#F4D35E',
    bgColor: '#F4D35E/10',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Subtle pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%233D405B' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block font-sans text-sm font-medium text-[#E07A5F] uppercase tracking-wider mb-4">
            How it works
          </span>
          <h2 className="font-fraunces text-4xl md:text-5xl font-semibold text-[#3D405B] mb-4">
            Three steps to understanding
          </h2>
          <p className="text-lg text-[#3D405B]/60 max-w-2xl mx-auto font-sans">
            No more guessing what your furry friend wants. Turn confusion into
            connection in seconds.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.6 }}
              className="relative"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-[2px] bg-gradient-to-r from-[#3D405B]/10 to-transparent" />
              )}

              <div className="bg-[#FDF8F3] rounded-3xl p-8 h-full border border-[#3D405B]/5 hover:shadow-xl hover:shadow-[#3D405B]/5 transition-all duration-300 hover:-translate-y-1">
                {/* Step number */}
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: `${step.color}15` }}
                  >
                    <step.icon
                      className="w-7 h-7"
                      style={{ color: step.color }}
                    />
                  </div>
                  <span
                    className="font-fraunces text-5xl font-bold opacity-20"
                    style={{ color: step.color }}
                  >
                    {index + 1}
                  </span>
                </div>

                <h3 className="font-fraunces text-2xl font-semibold text-[#3D405B] mb-3">
                  {step.title}
                </h3>
                <p className="text-[#3D405B]/60 font-sans leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
