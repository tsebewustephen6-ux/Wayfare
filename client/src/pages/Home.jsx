import Hero from '../components/Hero'
import FeaturedSection from '../components/FeaturedSection'
import Banner from '../components/Banner'
import Testimonial from '../components/Testimonial'
import Newsletter from '../components/Newsletter'

export default function Home() {
  return <main className="shell pt-7"><Hero /><FeaturedSection /><Banner /><Testimonial /><Newsletter /></main>
}
