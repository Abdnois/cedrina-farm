import { Button, Container, Sprig } from '../components/ui'
import { notFound } from '../content'
import { useTitle } from '../lib/title'

export function NotFound({ message }: { message?: string }) {
  useTitle('Not found')
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <Sprig className="h-14 text-olive" />
      <p className="mt-6 font-serif text-[110px] leading-none text-citrus md:text-[170px]">{notFound.eyebrow}</p>
      <h1 className="mt-4 max-w-xl text-balance font-serif text-[36px] leading-[1.02] text-forest md:text-[50px]">{message ?? notFound.title}</h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">{notFound.body}</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button to="/">{notFound.cta}</Button>
        <Button to="/shop" variant="outline">
          The collection
        </Button>
      </div>
    </Container>
  )
}
