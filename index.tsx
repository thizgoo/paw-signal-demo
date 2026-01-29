import { createFileRoute } from '@tanstack/react-router'
import { Hero, HowItWorks, Features, CTA } from '@/components/landing'

export const Route = createFileRoute('/_public/')({
  component: Index,
})

function Index() {
  return (
    <main className="min-h-screen">
      <Hero />
      <HowItWorks />
      <Features />
      <CTA />
    </main>
  )
}
