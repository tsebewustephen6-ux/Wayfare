import { motion } from 'motion/react'
import { Star } from 'lucide-react'
import { assets, testimonials } from '../assets/assets'
import Title, { reveal } from './Title'

export default function Testimonial() {
  return <section className="shell section">
    <Title title="What Our Customers Say" subTitle="Hear from travelers who have booked with Wayfare." />
    <div className="testimonial-grid">{testimonials.map(([name, location, quote], index) =>
      <motion.figure key={name} className="testimonial" {...reveal} transition={{ ...reveal.transition, delay: index * 0.12 }}>
        <figcaption><span className="portrait" style={{ backgroundImage: 'url(' + assets.portraits + ')', backgroundPosition: (index * 50) + '% center' }} aria-hidden="true" />
        <div><strong>{name}</strong><p>{location}</p></div></figcaption>
        <div className="stars" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill="currentColor" />)}</div>
        <blockquote>“{quote}”</blockquote>
      </motion.figure>)}</div>
  </section>
}
