
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { setTitle } from '../utils/seo'
import { fetchProducts } from '../services/productsService'

export default function Products() {
  const [searchParams] = useSearchParams()
  const collection = searchParams.get('collection')

  const [q, setQ] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const isMenCollection = collection === 'men'
  const isKidsCollection = collection === 'kids'
  const isWomenCollection = collection === 'women'

  useEffect(() => {
    if (isMenCollection) {
      setTitle('الكوليكشن الرجالي الشتوي - نبراس')
    } else if (isKidsCollection) {
      setTitle('كوليكشن الأطفال - نبراس')
    } else if (isWomenCollection) {
      setTitle('الكوليكشن الحريمي - نبراس')
    } else {
      setTitle('المتجر - نبراس')
    }
  }, [isMenCollection, isKidsCollection, isWomenCollection])

  useEffect(() => {
    let mounted = true

    fetchProducts()
      .then((res) => {
        if (mounted) setProducts(res)
      })
      .catch((error) => {
        console.error('Error loading products:', error)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const filtered = useMemo(() => {
    const text = q.trim().toLowerCase()

    let result = products

    if (isMenCollection || isKidsCollection || isWomenCollection) {
      const targetCollection = isMenCollection
        ? 'men'
        : isKidsCollection
          ? 'kids'
          : 'women'

      result = result.filter(
        (product) => product.collection === targetCollection
      )
    }

    if (!text) return result

    return result.filter((product) => {
      if (!product) return false

      const name = (product.name || '').toLowerCase()
      const arabicName = product.arabicName || ''
      const category = (product.category || '').toLowerCase()

      const inName =
        name.includes(text) || arabicName.includes(text)

      const inCategory = category.includes(text)

      const inColors = (product.colors || []).some((color) =>
        (color.name || '').toLowerCase().includes(text)
      )

      return inName || inCategory || inColors
    })
  }, [
    q,
    products,
    isMenCollection,
    isKidsCollection,
    isWomenCollection,
  ])

  const pageTitle = isMenCollection
    ? 'الكوليكشن الرجالي'
    : isKidsCollection
      ? 'كوليكشن الأطفال'
      : isWomenCollection
        ? 'الكوليكشن الحريمي'
        : 'اكتشف منتجات نبراس'

  const pageDescription = isMenCollection
    ? 'اكتشف الكوليكشن الشتوي من نبراس، قطع مختارة تجمع بين الأناقة والراحة وتفاصيل تليق بيك.'
    : isKidsCollection
      ? 'اكتشف أولى قطع كوليكشن الأطفال من نبراس.'
      : isWomenCollection
        ? 'الكوليكشن الحريمي من نبراس قريبًا.'
        : 'اكتشف تشكيلتنا واختار القطع اللي تناسب ذوقك.'

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#faf8f2] py-14 text-center"
    >
      <div className="mx-auto max-w-7xl px-6">

        <header className="mb-12 flex w-full flex-col items-center text-center">
          <span className="text-sm font-semibold tracking-[0.3em] text-[#bea642]">
            NEBRAS COLLECTION
          </span>

          <h1 className="mt-5 w-full text-center text-3xl font-bold text-[#4a5225] md:text-5xl">
            {pageTitle}
          </h1>

          <p className="mx-auto mt-10 block w-full max-w-2xl text-center leading-8 text-base text-gray-600 md:text-lg">
            {pageDescription}
          </p>

          <div className="mx-auto mt-7 h-1 w-20 rounded-full bg-[#bea642]" />
        </header>

        {!isWomenCollection && (
          <div className="mx-auto mb-10 max-w-2xl">
            <div className="relative">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ابحث عن منتج أو لون..."
                className="w-full rounded-2xl border border-[#e8e2d3] bg-white p-4 text-center outline-none transition focus:border-[#bea642]"
              />

              {q && (
                <button
                  onClick={() => setQ('')}
                  className="absolute inset-y-0 left-4 flex items-center justify-center rounded-full p-2 text-gray-500"
                  aria-label="مسح البحث"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            جار تحميل المنتجات...
          </div>
        ) : filtered.length > 0 ? (
          <>
            <div className="mb-6 text-center">
              <h2 className="text-xl font-bold text-[#4a5225]">
                {isMenCollection
                  ? 'قطع الكوليكشن الرجالي'
                  : isKidsCollection
                    ? 'قطع كوليكشن الأطفال'
                    : 'جميع المنتجات'}
              </h2>

              <span className="mt-2 block text-sm text-gray-500">
                {filtered.length} منتج
              </span>
            </div>

            <div className="grid gap-8 text-right sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="py-20 text-center text-gray-500">
            {isWomenCollection
              ? 'الكوليكشن الحريمي قريبًا.'
              : q
                ? 'مفيش منتجات مطابقة لبحثك حاليًا.'
                : 'قريبًا هنضيف منتجات جديدة.'}
          </div>
        )}
      </div>
    </main>
  )
}
