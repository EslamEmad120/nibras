
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '../firebase/firebase'
import sampleProducts from '../data/sampleProducts'
import { PRODUCT_METADATA, PRODUCT_FABRICS } from '../data/productMetadata'
import { getImageGroups } from '../utils/imageMapper'

const AVAILABLE_COLORS = [
  { name: 'أسود', hex: '#171717' },
  { name: 'أزرق', hex: '#2563eb' },
  { name: 'بترولي', hex: '#006b70' },
  { name: 'كحلي', hex: '#172554' },
  { name: 'مينت', hex: '#98e2c6' },
  { name: 'لافندر', hex: '#b9a3e3' },
  { name: 'موف', hex: '#8b5a9f' },
  { name: 'أبيض', hex: '#ffffff' },
  { name: 'برجاندي', hex: '#800020' },
  { name: 'زيتي', hex: '#556b2f' },
  { name: 'بني', hex: '#92400e' },
]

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

    const defaultImage =
      images.find((img) => img.color === 'Default')?.src ||
      images[0]?.src ||
      ''

    const colors = AVAILABLE_COLORS.map((color) => ({
      name: color.name,
      arabicName: color.name,
      hex: color.hex,
      image: defaultImage,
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
      images: defaultImage ? [defaultImage] : [],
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
