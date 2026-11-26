import { motion } from 'motion/react'

import { Button, Container, Eyebrow, SectionHeading, Sprig } from '../components/ui'
import { brand, farm, img } from '../content'
import { useTitle } from '../lib/title'

const rise = { initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-70px' }, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }

export function Farm() {
  useTitle('Our story')
  return (
    <>
      <Container className="grid gap-12 pb-20 pt-14 md:pt-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-20">
        <SectionHeading as="h1" eyebrow={farm.eyebrow} title={farm.title}>
          <p>{farm.intro}</p>
        </SectionHeading>
        <img src={img('kitchen')} alt="Copper pans and rows of freshly filled jars in the SOLEA atelier" className="aspect-[4/3] w-full object-cover" />
      </Container>

      <section className="bg-forest-deep text-on-dark">
        <Container className="grid grid-cols-2 gap-px bg-on-dark/15 sm:grid-cols-4">
          {farm.stats.map((s) => (
            <div key={s.label} className="bg-forest-deep px-5 py-10 md:px-8 md:py-12">
              <span className="block font-serif text-[52px] leading-none text-citrus-light md:text-[62px]">{s.value}</span>
              <span className="mt-3 block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-on-dark-muted">{s.label}</span>
            </div>
          ))}
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container className="grid gap-16 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <img src={img('harvest')} alt="Hands picking a lemon into a wicker basket" loading="lazy" className="aspect-[3/4] w-full object-cover" />
            <p className="mt-3 text-[9.5px] uppercase tracking-[0.18em] text-muted">The lower grove, first light</p>
          </div>
          <ol className="relative border-l border-line-strong pl-8 md:pl-12">
            {farm.timeline.map((t) => (
              <motion.li key={t.year} {...rise} className="relative pb-14 last:pb-0">
                <span aria-hidden className="absolute -left-[39px] top-2 size-2.5 rounded-full bg-terracotta ring-4 ring-ivory md:-left-[55px]" />
                <p className="font-serif text-[18px] italic text-terracotta-text">{t.year}</p>
                <h2 className="mt-1.5 font-serif text-[34px] leading-[1.05] text-forest md:text-[44px]">{t.title}</h2>
                <p className="mt-3 max-w-xl text-[16px] leading-[1.75] text-muted">{t.body}</p>
              </motion.li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-olive py-24 text-on-dark md:py-32">
        <Container>
          <SectionHeading eyebrow="The seasons" title={farm.seasonsTitle} dark />
          <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:grid-cols-7">
            {farm.seasons.map((s) => (
              <li key={s.month} className="border-t border-on-dark/30 pt-4">
                <Sprig className="h-7 text-citrus" />
                <p className="mt-3 font-serif text-[30px] leading-none">{s.month}</p>
                <p className="mt-2 text-[12px] leading-snug text-on-dark-muted">{s.crop}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="visit" className="scroll-mt-6 py-24 md:py-32">
        <Container className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <img src={img('farm-hill')} alt="The stone farmhouse and citrus terraces above the sea" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          <div>
            <Eyebrow>Visit</Eyebrow>
            <h2 className="mt-4 font-serif text-[40px] leading-[1.02] text-forest md:text-[52px]">{farm.kitchenTitle}</h2>
            <p className="mt-5 max-w-lg text-[16px] leading-[1.75] text-muted">{farm.kitchenBody}</p>
            <p className="mt-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-muted">
              <span aria-hidden className="h-px w-8 bg-line-strong" />
              {brand.place}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${brand.email}?subject=Visiting%20SOLEA`}
                className="inline-flex h-11 items-center rounded-control bg-terracotta px-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-forest"
              >
                {farm.visitCta}
              </a>
              <Button to="/shop" variant="outline">
                Shop the pantry
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
