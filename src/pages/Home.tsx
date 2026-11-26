import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'

import { JarTile, ProductCard } from '../components/Cards'
import { Newsletter } from '../components/Chrome'
import { HeroCarousel } from '../components/HeroCarousel'
import { Button, Container, Eyebrow, SectionHeading, Sprig } from '../components/ui'
import { categories, home, img, newsletter, products } from '../content'
import { useStock } from '../lib/stock'
import { useTitle } from '../lib/title'

const rise = { initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-70px' }, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }

export function Home() {
  useTitle()
  const stock = useStock()
  const next = useRef<HTMLDivElement>(null)
  const best = ['smeraldo', 'arance-a-fette', 'fichi-e-noci', 'pesto-rosso'].map((s) => products.find((p) => p.slug === s)!)

  const [before, ...after] = home.statement.lead.split(home.statement.accent)

  return (
    <>
      <HeroCarousel onScroll={() => next.current?.scrollIntoView({ behavior: 'smooth' })} />

      {/* Philosophy */}
      <div ref={next} className="scroll-mt-0 bg-forest-deep text-on-dark">
        <Container className="grid gap-10 py-24 md:grid-cols-[0.7fr_1.3fr] md:gap-20 md:py-32">
          <motion.div {...rise}>
            <Eyebrow dark>{home.statement.eyebrow}</Eyebrow>
            <Sprig className="mt-8 hidden h-20 text-citrus md:block" />
          </motion.div>
          <motion.div {...rise}>
            <p className="text-balance font-serif text-[34px] leading-[1.08] md:text-[54px]">
              {before}
              <em className="text-citrus-light">{home.statement.accent}</em>
              {after.join(home.statement.accent)}
            </p>
            <p className="mt-8 max-w-2xl text-[16px] leading-[1.75] text-on-dark-muted md:text-[17px]">{home.statement.body}</p>
            <p className="mt-10 flex items-center gap-4 text-[10px] uppercase tracking-[0.22em] text-on-dark-muted">
              <span aria-hidden className="h-px w-10 bg-citrus" />
              Elena & Matteo, founders
            </p>
          </motion.div>
        </Container>
      </div>

      {/* Collection */}
      <section className="py-24 md:py-32">
        <Container>
          <SectionHeading eyebrow={home.categories.eyebrow} title={home.categories.title} />
          <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c, i) => {
              const p = products.find((x) => x.image === c.image)!
              return (
                <motion.div key={c.id} {...rise}>
                  <Link to={`/shop?c=${c.id}`} className="group block">
                    <div className="relative overflow-hidden bg-ivory-2">
                      <JarTile product={p} className="aspect-[4/5] [&_.jar]:group-hover:-translate-y-2 [&_.jar]:group-hover:rotate-[3deg]" />
                      <span className="absolute left-4 top-4 font-serif text-[13px] italic text-forest/60">0{i + 1}</span>
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-3 border-t border-line pt-4">
                      <div>
                        <h3 className="font-serif text-[26px] leading-none text-forest">{c.title}</h3>
                        <p className="mt-2 max-w-[24ch] text-[14px] leading-snug text-muted">{c.blurb}</p>
                      </div>
                      <ArrowRight className="mt-2 size-4 shrink-0 text-forest transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Bestsellers */}
      <section className="bg-ivory-2 py-24 md:py-32">
        <Container>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading eyebrow={home.bestsellers.eyebrow} title={home.bestsellers.title} />
            <Button to="/shop" variant="outline">
              {home.bestsellers.cta} <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {best.map((p) => (
              <motion.div key={p.slug} {...rise}>
                <ProductCard product={p} stock={stock} />
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Story */}
      <section className="grid lg:grid-cols-2">
        <motion.div {...rise} className="relative order-2 min-h-[420px] lg:order-1 lg:min-h-[680px]">
          <img src={img('harvest')} alt="Hands picking lemons into a wicker basket" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </motion.div>
        <div className="order-1 flex items-center bg-forest px-5 py-20 text-on-dark md:px-16 lg:order-2 lg:px-20">
          <motion.div {...rise} className="max-w-xl">
            <SectionHeading eyebrow={home.story.eyebrow} title={home.story.title} dark>
              <p>{home.story.body}</p>
            </SectionHeading>
            <div className="mt-9">
              <Button to="/farm" variant="light">
                {home.story.cta} <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Promises */}
      <section className="border-y border-line">
        <Container className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {home.promises.map((p, i) => (
            <div key={p.title} className="bg-ivory px-0 py-8 sm:px-8">
              <span className="font-serif text-[13px] italic text-terracotta-text">0{i + 1}</span>
              <h3 className="mt-3 font-serif text-[24px] leading-tight text-forest">{p.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* Letters */}
      <section className="overflow-hidden bg-forest-deep text-on-dark">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="flex min-w-0 flex-col justify-center px-5 py-20 md:px-12 md:py-24 lg:px-20">
            <Eyebrow dark>{newsletter.eyebrow}</Eyebrow>
            <h2 className="mt-5 max-w-md text-balance font-serif text-[40px] leading-[1.05] md:text-[54px]">{newsletter.title}</h2>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-on-dark-muted">{newsletter.body}</p>
            <div className="mt-8">
              <Newsletter />
            </div>
          </div>
          <div className="relative min-h-[320px] min-w-0 lg:min-h-[460px]">
            <img src={img('kitchen')} alt="Copper pans, basil and rows of freshly filled jars in the atelier" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>
    </>
  )
}
