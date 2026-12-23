import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'

import { getProductById } from '../services/productsService'
import { useCart } from '../context/CartContext'
import {
  PRODUCT_FABRICS,
  PRODUCT_METADATA,
  getAvailableFabrics,
  getFabricPrice,
} from '../data/productMetadata'
import { trackGA } from '../utils/analytics'

import QuantitySelector from '../components/QuantitySelector'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

function formatPrice(price, currency = 'EGP') {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(price || 0)
}

function setTitle(title) {
  document.title = `${title} | Nebras`
}

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const trackedProductId = useRef(null)

  useEffect(() => {
    let isMounted = true

    async function loadProduct() {
      setLoading(true)

      try {
        const result = await getProductById(id)

        if (!isMounted) return

        setProduct(result)

        if (result) {
          setSelectedColor(result.colors?.[0] || null)
          setSelectedSize(result.sizes?.[0] || null)
          setTitle(result.arabicName || result.name || 'تفاصيل المنتج')
        }
      } catch (error) {
        console.error('Loading product failed:', error)

        if (isMounted) {
          setProduct(null)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      isMounted = false
    }
  }, [id])

  useEffect(() => {
    if (!product || trackedProductId.current === String(product.id)) return

    const collection =
      product.collection ||
      PRODUCT_METADATA[product.id]?.collection ||
      'men'

    const availableFabrics = getAvailableFabrics(collection)

    const defaultFabric =
      availableFabrics.find((fabric) => fabric.id === 'milton') ||
      availableFabrics[0]

    if (!defaultFabric) return

    const price = getFabricPrice(defaultFabric.id, collection)

    trackGA('view_item', {
      currency: product.currency || 'EGP',
      value: price,
      items: [{
        item_id: String(product.id),
        item_name: product.arabicName || product.name || 'منتج',
        item_category: collection,
        item_variant: defaultFabric.name,
        price,
        quantity: 1,
      }],
    })

    trackedProductId.current = String(product.id)
  }, [product])

  if (loading) {
    return <LoadingSpinner />
  }

  if (!product) {
    return (
      <section dir="rtl">
        <EmptyState
          title="المنتج غير موجود"
          description="معلش، المنتج ده مش متاح حاليًا."
          actionLabel="الرجوع للمنتجات"
          onAction={() => navigate('/products')}
        />
      </section>
    )
  }

  const metadata = PRODUCT_METADATA[product.id]

  const collection =
    product.collection ||
    metadata?.collection ||
    'men'

  const availableFabrics = getAvailableFabrics(collection)

  const prices = availableFabrics.map((fabric) =>
    getFabricPrice(fabric.id, collection)
  )

  const minPrice = prices.length ? Math.min(...prices) : 0
  const maxPrice = prices.length ? Math.max(...prices) : 0

  function handleAddToCart() {
    const defaultFabric =
      PRODUCT_FABRICS.find(
        (fabric) =>
          fabric.id === 'milton' &&
          getFabricPrice(fabric.id, collection) > 0
      ) || availableFabrics[0]

    if (!defaultFabric) {
      alert('لا يوجد نوع قماش متاح للمنتج حاليًا')
      return
    }

    const fabricPrice = getFabricPrice(
      defaultFabric.id,
      collection
    )

    const forCart = {
      ...product,
      collection,
      price: fabricPrice,
      discountPrice: null,
      currency: product.currency || 'EGP',
      selectedImage:
        selectedColor?.image ||
        product.colors?.[0]?.image ||
        product.image,
      fabricId: defaultFabric.id,
      fabricName: defaultFabric.name,
    }

    addItem(forCart, {
      quantity: qty,
      color: selectedColor?.arabicName || selectedColor?.name || null,
      size: selectedSize || null,
      fabricId: defaultFabric.id,
    })

    navigate('/cart')
  }

  const currentImage =
    selectedColor?.image ||
    product.colors?.[0]?.image ||
    product.image ||
    product.images?.[0]

  return (
    <section className="container mx-auto px-4 py-8" dir="rtl">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl bg-gray-100"
          >
            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name || product.arabicName}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center text-gray-400">
                لا توجد صورة للمنتج
              </div>
            )}
          </motion.div>
        </div>

        <div className="flex flex-col">
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="mb-3 text-2xl font-bold text-gray-900 md:text-3xl">
              {product.arabicName || product.name}
            </h1>

            {product.description && (
              <p className="mb-5 leading-8 text-gray-600">
                {product.description}
              </p>
            )}

            <div className="mb-7">
              {prices.length > 0 ? (
                <>
                  <p className="text-xl font-bold text-gray-900">
                    من {formatPrice(minPrice)} إلى {formatPrice(maxPrice)}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    السعر النهائي حسب نوع القماش اللي هتختاره في السلة
                  </p>
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  السعر غير متاح حاليًا
                </p>
              )}
            </div>

            {product.colors?.length > 0 && (
              <div className="mb-6">
                <h2 className="mb-3 font-semibold text-gray-900">
                  اللون: {selectedColor?.arabicName || selectedColor?.name || 'اختار لون'}
                </h2>

                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color) => {
                    const isLight = color.hex?.toLowerCase() === '#ffffff'

                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`h-10 w-10 rounded-full border-2 transition ${
                          selectedColor?.name === color.name
                            ? 'border-black ring-2 ring-gray-300 ring-offset-2'
                            : 'border-gray-300'
                        }`}
                        style={{
                          backgroundColor: color.hex || '#d6d3d1',
                          borderColor: isLight ? '#d1d5db' : undefined,
                        }}
                        title={color.arabicName || color.name}
                        aria-label={color.arabicName || color.name}
                        aria-pressed={selectedColor?.name === color.name}
                      />
                    )
                  })}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <h2 className="mb-3 font-semibold text-gray-900">
                  المقاس
                </h2>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 rounded-lg border px-4 py-2 transition ${
                        selectedSize === size
                          ? 'border-black bg-black text-white'
                          : 'border-gray-300 bg-white text-gray-800 hover:border-black'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-7">
              <h2 className="mb-3 font-semibold text-gray-900">
                الكمية
              </h2>

              <QuantitySelector
                value={qty}
                onChange={setQty}
              />
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!availableFabrics.length}
              className="w-full rounded-xl bg-black px-6 py-4 font-bold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              أضف إلى السلة
            </button>

            <p className="mt-3 text-center text-sm text-gray-500">
              هتقدر تختار نوع القماش وتحدد سعره من صفحة السلة
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
