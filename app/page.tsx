import { Navbar } from '@/app/components/navbar'
import { Hero } from '@/app/components/hero'
import { About } from '@/app/components/about'
import { Projects } from '@/app/components/projects'
import { Automations } from '@/app/components/automations'
import { Technologies, TechMarquee } from '@/app/components/technologies'
import { Contact } from '@/app/components/contact'
import { Footer } from '@/app/components/footer'
import { BackgroundRibbon } from './components/background-ribbon'
import { RdEffects } from './components/rd-effects'

export default function Page() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Navbar />
      <Hero />
      <About />
      <Projects />
      <Automations />
      <Technologies />
      <Contact />
      <Footer />
      <BackgroundRibbon />
      <TechMarquee />
      <RdEffects />
    </main>
  )
}
