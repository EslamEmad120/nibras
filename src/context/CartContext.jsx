import { createContext, useContext, useEffect, useState } from 'react'
import { BRAND } from '../config/config'
import { PRODUCT_FABRICS } from '../data/productMetadata'

const CartContext = createContext()

export function useCart() {
  return useContext(CartContext)
}

const STORAGE_KEY = 'nebras_cart_v3'

const DEFAULT_FABRIC =
  PRODUCT_FABRICS.find((fabric) => fabric.id === 'milton') ||
  PRODUCT_FABRICS[0]

function getFabric(fabricId) {
  return (
    PRODUCT_FABRICS.find((fabric) => fabric.id === fabricId) ||
    DEFAULT_FABRIC
  )
}

function normalizeCartItem(item) {
  const fabric = getFabric(item.fabricId)

  return {
    ...item,
    fabricId: fabric.id,
    fabricName: fabric.name,
    price: fabric.price,
    discountPrice: null,
    quantity: Math.max(1, Number(item.quantity) || 1),
    color: item.color || null,
    size: item.size || null,
  }
}

function sameProductVariant(item, id, color, size, fabricId) {
  return (
    item.id === id &&
    (item.color || null) === (color || null) &&
    (item.size || null) === (size || null) &&
    (item.fabricId || DEFAULT_FABRIC.id) === fabricId
  )
}

function readInitialCart() {
  try {
    const currentCart = localStorage.getItem(STORAGE_KEY)

    // قراءة السلة القديمة لو مفيش بيانات محفوظة بالمفتاح الحالي
    const oldCart = currentCart
      ? null
      : localStorage.getItem('nebras_cart_v2')

    const raw = currentCart || oldCart

    if (!raw) return []

    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed)) return []

    return parsed.map(normalizeCartItem)
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.warn('Saving cart failed:', error)
    }
  }, [items])

  function addItem(product, options = {}) {
    const quantity = Math.max(1, Number(options.quantity) || 1)
    const fabric = getFabric(options.fabricId || product.fabricId)

    const newItem = normalizeCartItem({
      ...product,
      quantity,
      color: options.color || null,
      size: options.size || null,
      fabricId: fabric.id,
      fabricName: fabric.name,
      price: fabric.price,
      discountPrice: null,
    })

    setItems((previousItems) => {
      const existingIndex = previousItems.findIndex((item) =>
        sameProductVariant(
          item,
          newItem.id,
          newItem.color,
          newItem.size,
          newItem.fabricId
        )
      )

      if (existingIndex !== -1) {
        return previousItems.map((item, index) =>
          index === existingIndex
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item
        )
      }

      return [...previousItems, newItem]
    })
  }

  function removeItem(id, color, size, fabricId = DEFAULT_FABRIC.id) {
    setItems((previousItems) =>
      previousItems.filter(
        (item) =>
          !sameProductVariant(
            item,
            id,
            color,
            size,
            fabricId || DEFAULT_FABRIC.id
          )
      )
    )
  }

  function updateQuantity(
    id,
    color,
    size,
    quantity,
    fabricId = DEFAULT_FABRIC.id
  ) {
    const newQuantity = Number(quantity)

    if (newQuantity <= 0) {
      removeItem(id, color, size, fabricId)
      return
    }

    setItems((previousItems) =>
      previousItems.map((item) =>
        sameProductVariant(
          item,
          id,
          color,
          size,
          fabricId || DEFAULT_FABRIC.id
        )
          ? { ...item, quantity: newQuantity }
          : item
      )
    )
  }

  function updateFabric(id, color, size, oldFabricId, newFabricId) {
    const newFabric = getFabric(newFabricId)
    const currentFabricId = oldFabricId || DEFAULT_FABRIC.id

    if (currentFabricId === newFabric.id) return

    setItems((previousItems) => {
      const currentIndex = previousItems.findIndex((item) =>
        sameProductVariant(
          item,
          id,
          color,
          size,
          currentFabricId
        )
      )

      if (currentIndex === -1) return previousItems

      const currentItem = previousItems[currentIndex]

      const existingTargetIndex = previousItems.findIndex(
        (item, index) =>
          index !== currentIndex &&
          sameProductVariant(
            item,
            id,
            color,
            size,
            newFabric.id
          )
      )

      // لو فيه نفس المنتج بنفس اللون والمقاس ونوع القماش الجديد،
      // ندمج الكميات بدل ما نكرر المنتج في السلة.
      if (existingTargetIndex !== -1) {
        return previousItems.reduce((result, item, index) => {
          if (index === currentIndex) return result

          if (index === existingTargetIndex) {
            result.push({
              ...item,
              quantity: item.quantity + currentItem.quantity,
            })
          } else {
            result.push(item)
          }

          return result
        }, [])
      }

      return previousItems.map((item, index) =>
        index === currentIndex
          ? {
              ...item,
              fabricId: newFabric.id,
              fabricName: newFabric.name,
              price: newFabric.price,
              discountPrice: null,
            }
          : item
      )
    })
  }

  function clearCart() {
    setItems([])
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  )

  const delivery = items.length > 0 ? BRAND.deliveryFees : 0
  const total = subtotal + delivery

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        updateFabric,
        clearCart,
        subtotal,
        delivery,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}