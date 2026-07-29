import { createContext, useContext, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { inboundSeed, inventorySeed, locationsSeed, outboundSeed, productsSeed, rolesSeed, stocktakesSeed, usersSeed } from '../data/mock'
import type { InboundOrder, InventoryItem, LocationItem, OutboundOrder, Product, RoleItem, StocktakeTask, UserItem } from '../types'

interface AppStoreValue {
  products: Product[]
  setProducts: Dispatch<SetStateAction<Product[]>>
  inventory: InventoryItem[]
  setInventory: Dispatch<SetStateAction<InventoryItem[]>>
  inboundOrders: InboundOrder[]
  setInboundOrders: Dispatch<SetStateAction<InboundOrder[]>>
  outboundOrders: OutboundOrder[]
  setOutboundOrders: Dispatch<SetStateAction<OutboundOrder[]>>
  locations: LocationItem[]
  setLocations: Dispatch<SetStateAction<LocationItem[]>>
  stocktakes: StocktakeTask[]
  setStocktakes: Dispatch<SetStateAction<StocktakeTask[]>>
  users: UserItem[]
  setUsers: Dispatch<SetStateAction<UserItem[]>>
  roles: RoleItem[]
}

const AppStoreContext = createContext<AppStoreValue | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState(productsSeed)
  const [inventory, setInventory] = useState(inventorySeed)
  const [inboundOrders, setInboundOrders] = useState(inboundSeed)
  const [outboundOrders, setOutboundOrders] = useState(outboundSeed)
  const [locations, setLocations] = useState(locationsSeed)
  const [stocktakes, setStocktakes] = useState(stocktakesSeed)
  const [users, setUsers] = useState(usersSeed)

  const value = useMemo(() => ({
    products, setProducts, inventory, setInventory, inboundOrders, setInboundOrders,
    outboundOrders, setOutboundOrders, locations, setLocations, stocktakes, setStocktakes,
    users, setUsers, roles: rolesSeed,
  }), [products, inventory, inboundOrders, outboundOrders, locations, stocktakes, users])

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore() {
  const store = useContext(AppStoreContext)
  if (!store) throw new Error('useAppStore must be used inside AppStoreProvider')
  return store
}
