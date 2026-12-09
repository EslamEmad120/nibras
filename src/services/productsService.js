
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '../firebase/firebase'
import sampleProducts from '../data/sampleProducts'
import { PRODUCT_METADATA, PRODUCT_FABRICS } from '../data/productMetadata'
import { getImageGroups } from '../utils/imageMapper'

function colorNameToHex(name) {
  const colors = {
    Default: '#d6d3d1',
    Black: '#171717',
    White: '#ffffff',
    Red: '#dc2626',
    Blue: '#2563eb',
    Green: '#16a34a',
    Gray: '#6b7280',
    Brown: '#92400e',
  }

  return colors[name] || '#d6d3d1'
}

function filterAndMapProducts(products) {
  const groups = getImageGroups()
  const keys = Object.keys(groups)

  return keys.map((key) => {
    const images = groups[key]

    const keyMatch = products.find(
      (product) =>
        product &&
        String(product.id || '').toLowerCase() === key.toLowerCase()
    )

    const colors = images.map((img) => ({
      name: img.color,
      arabicName: img.color,
      hex: colorNameToHex(img.color),
      image: img.src,
    }))

    const metadataOverride = PRODUCT_METADATA[key] || {}

    const inferredCollection = key.startsWith('kids-')
      ? 'kids'
      : key.startsWith('women-')
        ? 'women'
        : 'men'

    const baseProduct = keyMatch || {
      id: key,
      name: `منتج ${key}`,
      arabicName: metadataOverride.arabicName || `منتج ${key}`,
      description: '',
      price: 600,
      discountPrice: null,
      category: metadataOverride.category || 'T-Shirts',
      collection: inferredCollection,
      sizes: [],
      stock: 0,
      featured: false,
      bestSeller: false,
      createdAt: Date.now(),
      currency: 'EGP',
    }

    return {
      ...baseProduct,
      ...metadataOverride,
      id: key,
      price: 600,
      discountPrice: null,
      fabrics: PRODUCT_FABRICS,
      collection:
        metadataOverride.collection ||
        baseProduct.collection ||
        inferredCollection,
      colors,
      images: colors.map((color) => color.image),
      currency:
        metadataOverride.currency ||
        baseProduct.currency ||
        'EGP',
    }
  })
}

const PRODUCTS_COLLECTION = 'products'

export async function fetchProducts() {
  if (!db) {
    return filterAndMapProducts(sampleProducts)
  }

  try {
    const q = query(
      collection(db, PRODUCTS_COLLECTION),
      orderBy('createdAt', 'desc')
    )

    const snap = await getDocs(q)

    if (snap.empty) {
      return filterAndMapProducts(sampleProducts)
    }

    const products = []

    snap.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
      })
    })

    return filterAndMapProducts(products)
  } catch (error) {
    console.warn('fetchProducts', error)
    return filterAndMapProducts(sampleProducts)
  }
}

export async function getProductById(id) {
  const products = await fetchProducts()
  return products.find((product) => product.id === id) || null
}
