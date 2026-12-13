import { motion } from 'motion/react'
import { assets } from '../assets/assets'
import { reveal } from './Title'

export default function Banner() {
  return <section className="shell"><motion.div className="banner" {...reveal}>
    <div><h2>Do You Own a Luxury Car?</h2><p>Put your car to work when you're not using it. List it on Wayfare and manage your rentals from your dashboard.</p>
      <motion.button className="button white" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button">List Your Car</motion.button>
    </div>
    <motion.img src={assets.banner} alt="Silver luxury SUV" loading="lazy" {...reveal} initial={{ opacity: 0, x: 48 }} whileInView={{ opacity: 1, x: 0 }} />
  </motion.div></section>
}
