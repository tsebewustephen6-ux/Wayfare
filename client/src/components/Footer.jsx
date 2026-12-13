import { Facebook, Instagram, Twitter, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Brand } from './Navbar'
import { reveal } from './Title'

export default function Footer() {
  return <footer className="site-footer"><div className="shell">
    <motion.div className="footer-grid" {...reveal}>
      <motion.div {...reveal}><Brand /><p>Premium car rentals for business trips, weekends away, and everything in between.</p>
        <div className="social" aria-hidden="true"><Instagram size={20} /><Facebook size={20} /><Twitter size={20} /><Mail size={20} /></div>
      </motion.div>
      <motion.div {...reveal}><h3>Quick Links</h3><Link to="/">Home</Link><Link to="/cars">Browse Cars</Link><Link to="/my-bookings">My Bookings</Link></motion.div>
      <motion.div {...reveal}><h3>Resources</h3><span>Help Center</span><span>Terms of Service</span><span>Privacy Policy</span><span>Insurance</span></motion.div>
      <motion.div {...reveal}><h3>Contact</h3><span>New York, NY</span><span>info@example.com</span></motion.div>
    </motion.div>
    <motion.div className="copyright" {...reveal}><p>© {new Date().getFullYear()} Wayfare. All rights reserved.</p><p>Privacy Policy · Terms · Sitemap</p></motion.div>
  </div></footer>
}
