import { useState } from 'react'
import { CartProvider } from './state/cart.jsx'
import Header from './components/Header.jsx'
import Signature from './components/Signature.jsx'
import Menu from './components/Menu.jsx'
import Story from './components/Story.jsx'
import Closing from './components/Closing.jsx'
import Footer from './components/Footer.jsx'
import ItemStage from './components/ItemStage.jsx'
import CartDrawer from './components/CartDrawer.jsx'

export default function App() {
  const [viewing, setViewing] = useState(null)
  return (
    <CartProvider>
      <a className="skip" href="#menu">Skip to the menu</a>
      <Header />
      <main>
        <Signature />
        <Menu onView={setViewing} />
        <Story />
        <Closing />
      </main>
      <Footer />
      {viewing && <ItemStage item={viewing} onClose={() => setViewing(null)} />}
      <CartDrawer />
    </CartProvider>
  )
}
