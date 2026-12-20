import { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'

export default function Testimonial() {
  const { api } = useAppContext()
  const [reviews, setReviews] = useState([])
  useEffect(() => {
    const controller = new AbortController()
    api.get('/api/reviews/featured', { signal: controller.signal }).then(({ data }) => setReviews(data.reviews)).catch(() => {})
    return () => controller.abort()
  }, [api])
  if (!reviews.length) return null
  return <section className="mt-16">
    <h2 className="editorial mb-5 text-3xl">From Wayfare renters</h2>
    <div className="grid gap-4 md:grid-cols-3">{reviews.map(review => <figure className="panel p-5" key={review._id}>
      <div className="text-amber-star" aria-label={review.rating + ' out of 5 stars'}>{'★'.repeat(review.rating)}</div>
      <blockquote className="my-3 text-sm">“{review.comment}”</blockquote>
      <figcaption className="text-xs text-ink-muted"><strong className="text-ink">{review.user?.name}</strong>{review.car && ' · ' + review.car.brand + ' ' + review.car.model}</figcaption>
    </figure>)}</div>
  </section>
}
