import { motion } from 'motion/react'
import { reveal } from './Title'

export default function Newsletter() {
  return <motion.section className="newsletter shell" {...reveal}>
    <motion.h2 {...reveal}>Never Miss a Deal!</motion.h2>
    <motion.p {...reveal} transition={{ duration: 0.5, delay: 0.1 }}>Subscribe for rental offers and updates.</motion.p>
    <motion.form {...reveal} transition={{ duration: 0.5, delay: 0.2 }} onSubmit={event => event.preventDefault()}>
      <input required type="email" aria-label="Email address" placeholder="Enter your email address" />
      <button className="button">Subscribe</button>
    </motion.form>
  </motion.section>
}
