import { createContext, useContext, useEffect, useState } from 'react'
import { BRAND } from '../config/config'
import {
  PRODUCT_FABRICS,
  PRODUCT_METADATA,
  getFabricPrice,
} from '../data/productMetadata'
import { trackGA, getGAItems } from '../utils/analytics'

const CartContext = createContext()

export function useCart() {
  return useContext(CartContext)
}

const STORAGE_KEY = 'nebras_cart_v3'
const WEIGHT_STORAGE_KEY = 'nebras_customer_weight_v1'

function getCollection(item) {
  return (
    item.collection ||
    PRODUCT_METADATA[item.id]?.collection ||
    'men'
  )
}

function getFabric(fabricId, collection = 'men') {
  const requestedFabric = PRODUCT_FABRICS.find(
    (fabric) => fabric.id === fabricId
  )

  if (
    requestedFabric &&
    getFabricPrice(requestedFabric.id, collection) > 0
  ) {
    return requestedFabric
  }

  return (
    PRODUCT_FABRICS.find(
      (fabric) =>
        fabric.id === 'milton' &&
        getFabricPrice(fabric.id, collection) > 0
    ) ||
    PRODUCT_FABRICS.find(
      (fabric) => getFabricPrice(fabric.id, collection) > 0
    ) ||
    PRODUCT_FABRICS[0]
  )
}

const DEFAULT_FABRIC =
  PRODUCT_FABRICS.find((fabric) => fabric.id === 'milton') ||
  PRODUCT_FABRICS[0]

function normalizeCartItem(item) {
  const collection = getCollection(item)
  const fabric = getFabric(item.fabricId, collection)

  return {
    ...item,
    collection,
    fabricId: fabric.id,
    fabricName: fabric.name,
    price: getFabricPrice(fabric.id, collection),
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

function readInitialWeight() {
  try {
    return localStorage.getItem(WEIGHT_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart)
  const [customerWeight, setCustomerWeight] = useState(readInitialWeight)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.warn('Saving cart failed:', error)
    }
  }, [items])

  useEffect(() => {
    try {
      if (customerWeight === '') {
        localStorage.removeItem(WEIGHT_STORAGE_KEY)
      } else {
        localStorage.setItem(WEIGHT_STORAGE_KEY, customerWeight)
      }
    } catch (error) {
      console.warn('Saving customer weight failed:', error)
    }
  }, [customerWeight])

  function addItem(product, options = {}) {
    const quantity = Math.max(1, Number(options.quantity) || 1)
    const collection = getCollection(product)

    const fabric = getFabric(
      options.fabricId || product.fabricId,
      collection
    )

    const newItem = normalizeCartItem({
      ...product,
      collection,
      quantity,
      color: options.color || null,
      size: options.size || null,
      fabricId: fabric.id,
      fabricName: fabric.name,
      price: getFabricPrice(fabric.id, collection),
      discountPrice: null,
    })

    // GA4: سجل الكمية التي أضافها العميل في هذه العملية فقط.
    trackGA('add_to_cart', {
      currency: 'EGP',
      value: Number(newItem.price || 0) * quantity,
      items: getGAItems([newItem]),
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

  function removeItem(
    id,
    color,
    size,
    fabricId = DEFAULT_FABRIC.id
  ) {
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
    setItems((previousItems) => {
      const currentIndex = previousItems.findIndex((item) =>
        sameProductVariant(
          item,
          id,
          color,
          size,
          oldFabricId || DEFAULT_FABRIC.id
        )
      )

      if (currentIndex === -1) return previousItems

      const currentItem = previousItems[currentIndex]
      const collection = getCollection(currentItem)
      const newFabric = getFabric(newFabricId, collection)

      if (currentItem.fabricId === newFabric.id) {
        return previousItems
      }

      const newPrice = getFabricPrice(
        newFabric.id,
        collection
      )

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
              price: newPrice,
              discountPrice: null,
            }
          : item
      )
    })
  }

  function clearCart() {
    setItems([])
    setCustomerWeight('')
  }

  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  )

  const weight = Number(customerWeight)

  const surchargePerItem =
    customerWeight !== '' &&
    Number.isFinite(weight) &&
    weight >= 90
      ? 50
      : 0

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * item.quantity,
    0
  )

  const weightSurcharge = totalQuantity * surchargePerItem

  const delivery = items.length > 0 ? BRAND.deliveryFees : 0

  const totalBeforeDelivery = subtotal + weightSurcharge

  const total = totalBeforeDelivery + delivery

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
        totalQuantity,
        customerWeight,
        setCustomerWeight,
        surchargePerItem,
        weightSurcharge,
        totalBeforeDelivery,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
