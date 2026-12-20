import { useAppContext } from '../context/AppContext'

export default function Banner() {
  const { listCars, isOwner } = useAppContext()
  return <section className="overflow-hidden rounded-3xl bg-hero-dark text-white sm:grid sm:grid-cols-2">
    <div className="px-7 py-10 sm:p-12">
      <h2 className="editorial text-4xl">Put your car to work.</h2>
      <p className="my-4 text-sm text-white/75">Set your own daily rate and manage availability from the Wayfare owner console.</p>
      <button onClick={listCars} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink">{isOwner ? 'Open Dashboard' : 'List Your Car'}</button>
    </div>
    <img src="/banner.webp" alt="" loading="lazy" className="hidden h-full max-h-72 w-full object-cover grayscale sm:block" />
  </section>
}
