import { motion } from 'motion/react'
import {
  Cat,
  History,
  Edit3,
  Shield,
  Zap,
  Camera,
  Brain,
  BookOpen,
  Heart,
} from 'lucide-react'

const features = [
  {
    icon: Camera,
    title: 'Photo & Video Analysis',
    description:
      'Upload photos or videos of your pet and get instant AI-powered insights into their behavior and emotions.',
  },
  {
    icon: Brain,
    title: 'Smart Interpretation',
    description:
      'Our AI analyzes body language, facial expressions, and context to decode what your pet is trying to communicate.',
  },
  {
    icon: BookOpen,
    title: 'Signal Library',
    description:
      "Build a personalized library of your pet's signals and behaviors. Track patterns and learn their unique language over time.",
  },
  {
    icon: Heart,
    title: 'Photo Albums',
    description:
      "Create beautiful collections of your pet's moments. Organize signals into albums and build lasting memories.",
  },
  {
    icon: History,
    title: 'Signal History',
    description:
      'Track patterns over time and see how your pet communicates in different situations.',
  },
  {
    icon: Edit3,
    title: 'Your Corrections',
    description:
      'Disagree with an analysis? Edit it! Your pet is unique, and you know them best.',
  },
  {
    icon: Shield,
    title: 'Private & Secure',
    description:
      'Your pet photos and data stay yours. We never share or sell your information.',
  },
  {
    icon: Zap,
    title: 'Instant Results',
    description:
      'Get behavior insights in seconds, not minutes. Perfect for in-the-moment understanding.',
  },
  {
    icon: Cat,
    title: 'Multiple Pets',
    description:
      'Have a whole zoo? Create profiles for each pet with their own signal library.',
  },
]

export function Features() {
  return (
    <section className="py-24 bg-[#3D405B] relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      <div className="absolute top-20 right-20 w-64 h-64 bg-[#E07A5F]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-64 h-64 bg-[#81B29A]/10 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block font-sans text-sm font-medium text-[#81B29A] uppercase tracking-wider mb-4">
            Features
          </span>
          <h2 className="font-fraunces text-4xl md:text-5xl font-semibold text-white mb-4">
            Everything you need to decode your pet
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto font-sans">
            Built by pet lovers, for pet lovers. Every feature designed to
            strengthen the bond between you and your companion.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="group"
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 h-full border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                <div className="w-12 h-12 bg-[#E07A5F]/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-6 h-6 text-[#E07A5F]" />
                </div>

                <h3 className="font-fraunces text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-white/60 font-sans text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
