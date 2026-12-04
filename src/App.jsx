import { useCallback, useEffect, useState } from 'react'
import { EventProvider } from './context/EventContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { content } from './data/content.js'
import { reviews } from './data/reviews.js'
import { useProducts } from './hooks/useProducts.js'
import ActiveEventBar from './components/events/ActiveEventBar.jsx'
import EventModal from './components/events/EventModal.jsx'
import AnnouncementBar from './components/layout/AnnouncementBar.jsx'
import Footer from './components/layout/Footer.jsx'
import Header from './components/layout/Header.jsx'
import MobileMenu from './components/layout/MobileMenu.jsx'
import WhatsAppFab from './components/layout/WhatsAppFab.jsx'
import Categories from './components/sections/Categories.jsx'
import CreateEvent from './components/sections/CreateEvent.jsx'
import Hero from './components/sections/Hero.jsx'
import MeetBaker from './components/sections/MeetBaker.jsx'
import Products from './components/sections/Products.jsx'
import Reviews from './components/sections/Reviews.jsx'
import StatStrip from './components/sections/StatStrip.jsx'
import CustomizeModal from './components/product/CustomizeModal.jsx'
import CartDrawer from './components/cart/CartDrawer.jsx'

function ShopPage() {
  const { products, categories, error } = useProducts()
  const [menuOpen, setMenuOpen] = useState(false)
  const [eventModalOpen, setEventModalOpen] = useState(false)
  const [customizeProduct, setCustomizeProduct] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState(null)

  const openEventModal = useCallback(() => setEventModalOpen(true), [])
  const closeEventModal = useCallback(() => setEventModalOpen(false), [])

  useEffect(() => {
    if (error) console.error('Unable to load the shop catalogue.', error)
  }, [error])

  function chooseCategory(categorySlug) {
    setActiveCategory(categorySlug)
    window.requestAnimationFrame(() => {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <CartProvider>
      <EventProvider>
        <AnnouncementBar />
        <Header onMenuClick={() => setMenuOpen(true)} onCartClick={() => setCartOpen(true)} />
        <ActiveEventBar onCreateEvent={openEventModal} />
        <MobileMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
        <main>
          <Hero />
          <StatStrip />
          <Categories categories={categories} onSelect={chooseCategory} />
          <CreateEvent onCreateEvent={openEventModal} />
          <Products
            products={products}
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onCustomize={setCustomizeProduct}
          />
          {error && <p className="service-error" role="alert">{content.products.loadError}</p>}
          <MeetBaker />
          <Reviews reviews={reviews} />
        </main>
        <Footer />
        <WhatsAppFab />
        <EventModal isOpen={eventModalOpen} onClose={closeEventModal} />
        <CustomizeModal
          product={customizeProduct}
          isOpen={Boolean(customizeProduct)}
          onClose={() => setCustomizeProduct(null)}
        />
        <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      </EventProvider>
    </CartProvider>
  )
}

export default function App() {
  return <ShopPage />
}
