import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'

import '../framer/footer.css'
import { createFlowerGarden } from '../lib/flowerGarden'

/*
  This footer is the exported Framer footer component. The markup and the class
  names below are taken from the export; `src/framer/footer.css` holds the
  component's own CSS, scoped under `.solea-footer`, plus the export's tablet
  and mobile breakpoint variants. Only the copy, links and the interactive
  flower canvas (the export ships an empty canvas that Framer's runtime drew)
  are adapted for this site.
*/

const CREAM = '#f2eee3'
const MUTED = '#b7b9ac'
const CHARCOAL = '#121411'
const SERIF = '"Cormorant Garamond", "Cormorant Garamond Placeholder", serif'

const css = (props: Record<string, string | number>): CSSProperties => props as unknown as CSSProperties

const wordmarkStyle = css({
  '--framer-font-family': SERIF,
  '--framer-font-size': '48px',
  '--framer-font-style': 'italic',
  '--framer-font-weight': '500',
  '--framer-letter-spacing': '-1.4px',
  '--framer-line-height': '1.05em',
  '--framer-text-color': CREAM,
})

const descriptionStyle = css({
  '--framer-font-size': '14px',
  '--framer-line-height': '1.6em',
  '--framer-text-color': MUTED,
})

const copyrightStyle = css({
  '--framer-font-size': '11px',
  '--framer-line-height': '1.6em',
  '--framer-text-color': MUTED,
})

const columnTitleStyle = css({
  '--framer-font-family': SERIF,
  '--framer-font-size': '26px',
  '--framer-font-weight': '500',
  '--framer-letter-spacing': '-0.35px',
  '--framer-line-height': '1.1em',
  '--framer-text-color': CREAM,
})

const linkStyle = css({
  '--framer-font-size': '14px',
  '--framer-letter-spacing': '-0.1px',
  '--framer-line-height': '1.5em',
  '--framer-text-color': MUTED,
})

const petalStyle = (rotate: number) =>
  css({
    '--border-bottom-width': '1px',
    '--border-color': CREAM,
    '--border-left-width': '1px',
    '--border-right-width': '1px',
    '--border-style': 'solid',
    '--border-top-width': '1px',
    borderRadius: '100px',
    transform: `rotate(${rotate}deg)`,
  })

const petals = [
  { className: 'framer-m8cqoq', rotate: 90 },
  { className: 'framer-6czdy2', rotate: 150 },
  { className: 'framer-zkpuip', rotate: 210 },
  { className: 'framer-19b8mvn', rotate: 270 },
  { className: 'framer-cwxta3', rotate: 330 },
  { className: 'framer-zwarbl', rotate: 390 },
]

type NavEntry = {
  container: string
  name: string
  label: string
  to?: string
}

type NavColumn = {
  title: string
  column: string
  titleBlock: string
  links: string
  items: NavEntry[]
}

const columns: NavColumn[] = [
  {
    title: 'Explore',
    column: 'framer-4zu6me',
    titleBlock: 'framer-vepe3t',
    links: 'framer-16qvkjq',
    items: [
      { container: 'framer-1pmt2i4-container', name: 'Our collection', label: 'Our collection', to: '/shop' },
      { container: 'framer-t6lebj-container', name: 'Our story', label: 'Our story', to: '/farm' },
      { container: 'framer-13uxuou-container', name: 'Contact', label: 'Contact', to: '/farm#visit' },
    ],
  },
  {
    title: 'Follow',
    column: 'framer-1y1gofh',
    titleBlock: 'framer-145jp3q',
    links: 'framer-yuzl6v',
    items: [
      { container: 'framer-1dq2l53-container', name: 'Instagram', label: 'Instagram' },
      { container: 'framer-1x9r67j-container', name: 'Pinterest', label: 'Pinterest' },
      { container: 'framer-1evbrc-container', name: 'Facebook', label: 'Facebook' },
    ],
  },
  {
    title: 'Information',
    column: 'framer-gefh2j',
    titleBlock: 'framer-16ycjv9',
    links: 'framer-1rijuea',
    items: [
      { container: 'framer-t09ktd-container', name: 'Contact', label: 'Contact', to: '/farm#visit' },
      { container: 'framer-iu8kur-container', name: 'Privacy', label: 'Privacy' },
      { container: 'framer-f8qmu1-container', name: 'Terms', label: 'Terms' },
    ],
  },
]

function NavItem({ entry }: { entry: NavEntry }) {
  const label = (
    <div className="framer-85xio6" data-framer-name="Label">
      <p dir="auto" className="framer-text" style={linkStyle}>
        {entry.label}
      </p>
    </div>
  )

  return (
    <div className={entry.container} data-framer-name={entry.name}>
      {entry.to ? (
        <Link
          to={entry.to}
          aria-label={entry.label}
          className="framer-Pji24 framer-1n50z1a framer-v-1n50z1a framer-11l454s"
          data-framer-name="Default"
          style={{ backgroundColor: CHARCOAL }}
        >
          {label}
        </Link>
      ) : (
        <span
          className="solea-static-link framer-Pji24 framer-1n50z1a framer-v-1n50z1a framer-11l454s"
          data-framer-name="Default"
          style={{ backgroundColor: CHARCOAL }}
        >
          {label}
        </span>
      )}
    </div>
  )
}

function FlowerMeadow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    const garden = createFlowerGarden(canvas, host, {
      atlas: '/images/footer-garden.png',
      density: 20,
      flowerScale: 110,
      windStrength: 55,
      stemColor: '#69705A',
      ambientMotion: true,
    })
    return () => garden.destroy()
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
    />
  )
}

export function SoleaFooter() {
  return (
    <div className="solea-footer">
      <footer
        className="framer-Reoxu framer-4hq6ia framer-v-4hq6ia"
        data-framer-name="Desktop"
        style={{ backgroundColor: CHARCOAL, maxWidth: '100%', width: '100%' }}
      >
        <div className="framer-1i4oxhq" data-framer-name="top">
          <div className="framer-fbmriq" data-framer-name="brand column">
            <Link to="/" className="framer-tjpgzc framer-1imgu17" data-framer-name="SOLEA identity" aria-label="SOLEA, home">
              <div className="framer-3pgxi0" data-framer-name="Botanical signet">
                {petals.map((petal, index) => (
                  <div
                    key={petal.className}
                    className={petal.className}
                    data-border="true"
                    data-framer-name={`Petal ${index + 1}`}
                    style={petalStyle(petal.rotate)}
                  />
                ))}
                <div
                  className="framer-o6ivsi"
                  data-framer-name="Flower center"
                  style={{ backgroundColor: CREAM, borderRadius: '100px' }}
                />
              </div>
              <div className="framer-t0c41" data-framer-name="wordmark" data-framer-component-type="RichTextContainer">
                <p dir="auto" className="framer-text" style={wordmarkStyle}>
                  SOLEA
                </p>
              </div>
            </Link>

            <div className="framer-14tvo0q" data-framer-name="description-text" data-framer-component-type="RichTextContainer">
              <p dir="auto" className="framer-text" style={descriptionStyle}>
                Artisan flavors, naturally. Thoughtful ingredients and Mediterranean traditions.
              </p>
            </div>

            <div
              className="framer-1det2yy"
              data-framer-name="copyright-text"
              data-framer-component-type="RichTextContainer"
              style={{ opacity: 0.64 }}
            >
              <p dir="auto" className="framer-text" style={copyrightStyle}>
                © 2026 SOLEA Studio
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="framer-wa4qxa" data-framer-name="navigation">
            {columns.map((column) => (
              <div key={column.title} className={column.column} data-framer-name={`${column.title.toLowerCase()} column`}>
                <div
                  className={column.titleBlock}
                  data-framer-name={`${column.title.toLowerCase()}-title`}
                  data-framer-component-type="RichTextContainer"
                >
                  <p dir="auto" className="framer-text" style={columnTitleStyle}>
                    {column.title}
                  </p>
                </div>
                <div className={column.links} data-framer-name={`${column.title.toLowerCase()} links`}>
                  {column.items.map((entry) => (
                    <NavItem key={entry.container} entry={entry} />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="framer-18y9d9q" data-framer-name="garden">
          <div
            className="framer-1labiek-container"
            data-framer-name="Interactive flower meadow"
            data-wind-flowers=""
          >
            <FlowerMeadow />
          </div>
        </div>
      </footer>
    </div>
  )
}
