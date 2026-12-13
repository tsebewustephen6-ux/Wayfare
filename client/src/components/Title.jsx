import { motion } from 'motion/react'
export const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.5, ease: 'easeOut' } }

export default function Title({ title, subTitle }) {
  return <motion.div className="section-title" {...reveal}><h2>{title}</h2>{subTitle && <p>{subTitle}</p>}</motion.div>
}
