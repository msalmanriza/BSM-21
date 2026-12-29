import './index.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Stats from './components/Stats'
import About from './components/About'
import Organization from './components/Organization'
import Gallery from './components/Gallery'
import Maps from './components/Maps'
import Contact from './components/Contact'
import Footer from './components/Footer'

function App() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <Navbar />
      <Hero />
      <Stats />
      <About />
      <Organization />
      <Gallery />
      <Maps />
      <Contact />
      <Footer />
    </div>
  )
}

export default App