// Wraps every PUBLIC page: navbar, footer, scroll button, first-visit loading screen.
// <Outlet /> is where the matched child route (Home, About, …) renders.
import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ScrollToTop from '../components/ScrollToTop'
import LoadingScreen from '../components/LoadingScreen'
import DevApiStatus from '../components/DevApiStatus'
import { useSettings } from '../hooks/useSettings'

// Module-level flag: the intro screen shows once per page load, not every time you
// come back from /admin to the public site.
let introShown = false

// Sets the browser tab title + Google description from Site Settings
const useSeo = ({ seo, siteName }) => {
  useEffect(() => {
    document.title = seo?.title || siteName
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    if (seo?.description) meta.content = seo.description
  }, [seo?.title, seo?.description, siteName])
}

const PublicLayout = () => {
  const { pathname } = useLocation()
  const [introDone, setIntroDone] = useState(introShown)
  const { settings, isPending } = useSettings() // starts loading DURING the intro screen
  useSeo(settings)

  useEffect(() => {
    if (introShown) return
    const timer = setTimeout(() => {
      introShown = true
      setIntroDone(true)
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  // Keep the intro up until settings arrive too (or fail → defaults), so the hero/contact
  // text never flashes from the defaults to the real values.
  // ONLY the first time: if we re-checked `isPending` later, a failing API would bounce the
  // page back to the loading screen every time a component re-tried the request (infinite loop).
  const settingsSettled = useRef(false)
  if (!isPending) settingsSettled.current = true

  // …but never wait more than 4s. A sleeping free Render server can take ~50s to wake up;
  // visitors get the page with default text + skeletons instead of a minute-long loader.
  const [waitedTooLong, setWaitedTooLong] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setWaitedTooLong(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  const loading = !introDone || (!settingsSettled.current && !waitedTooLong)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (loading) return <LoadingScreen />

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <ScrollToTop />
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      {import.meta.env.DEV && <DevApiStatus />}
    </div>
  )
}

export default PublicLayout
