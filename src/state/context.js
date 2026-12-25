import { createContext } from 'react'

// Lives on its own so that editing the menu while the site is running doesn't reset it.
export const CartContext = createContext(null)
