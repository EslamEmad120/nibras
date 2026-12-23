import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

import { useCart } from '../context/CartContext'
import {
  PRODUCT_FABRICS,
  PRODUCT_METADATA,
  getFabricPrice,
} from '../data/productMetadata'
import { trackGA, getGAItems } from '../utils/analytics'

import QuantitySelector from '../components/QuantitySelector'
import EmptyState from '../components/EmptyState'

function formatPrice(price, currency = 'EGP') {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(price || 0)
}

export default function Cart() {
  const navigate = useNavigate()
  const trackedCartView = useRef(false)

  const {
    items,
    updateQuantity,
    updateFabric,
    removeItem,
    clearCart,
    subtotal,
    totalQuantity,
    customerWeight,
    setCustomerWeight,
    surchargePerItem,
    weightSurcharge,
    totalBeforeDelivery,
  } = useCart()

  useEffect(() => {
    if (!items.length || trackedCartView.current) return

    const analyticsItems = items.map((item) => ({
      ...item,
      price: Number(item.price || 0) + surchargePerItem,
    }))

    trackGA('view_cart', {
      currency: 'EGP',
      value: subtotal + weightSurcharge,
      items: getGAItems(analyticsItems),
    })

    trackedCartView.current = true
  }, [items, subtotal, weightSurcharge, surchargePerItem])

  if (!items.length) {
    return (
      <section className="container mx-auto px-4 py-12" dir="rtl">
        <EmptyState
          title="السلة فاضية"
          description="لسه مفيش منتجات في السلة. اختار المنتجات اللي تعجبك وارجع هنا."
          actionLabel="تصفح المنتجات"
          onAction={() => navigate('/products')}
        />
      </section>
    )
  }

  const weight = Number(customerWeight)

  const hasWeight = customerWeight !== '' && Number.isFinite(weight) && weight > 0

  function handleBeginCheckout() {
    const analyticsItems = items.map((item) => ({
      ...item,
      price: Number(item.price || 0) + surchargePerItem,
    }))

    trackGA('begin_checkout', {
      currency: 'EGP',
      value: subtotal + weightSurcharge,
      items: getGAItems(analyticsItems),
    })

    navigate('/checkout')
  }

  return (
    <section className="container mx-auto max-w-5xl px-4 py-8" dir="rtl">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">
        سلة التسوق
      </h1>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">

          {/* الوزن */}
          <div className="rounded-2xl border border-[#e5dcc3] bg-white p-5">
            <h2 className="mb-2 text-lg font-bold text-[#4a5225]">
              الوزن بالكيلو
            </h2>

            <p className="mb-4 text-sm leading-7 text-gray-600">
              أدخل وزنك لحساب السعر النهائي للمنتجات قبل إتمام الطلب.
            </p>

            <input
              type="number"
              min="1"
              step="0.1"
              placeholder="مثال: 85"
              value={customerWeight}
              onChange={(e) => setCustomerWeight(e.target.value)}
              className="w-full rounded-xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
            />

            {hasWeight && weight >= 90 ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="font-bold text-amber-800">
                  تنبيه: الوزن
                </p>

                <p className="mt-1 text-sm leading-7 text-amber-800">
                  سعر الهودي بيزيد 50ج للأوزان فوق 90ك
                </p>

                <p className="mt-2 font-bold text-amber-900">
                  إجمالي الزيادة: {formatPrice(weightSurcharge)}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-500">
                الأوزان الأقل من 90 كجم لا يضاف عليها أي مبلغ إضافي.
              </p>
            )}
          </div>

          {/* المنتجات */}
          {items.map((item) => {
            const collection =
              item.collection ||
              PRODUCT_METADATA[item.id]?.collection ||
              'men'

            const availableFabrics = PRODUCT_FABRICS.filter(
              (fabric) =>
                getFabricPrice(fabric.id, collection) > 0
            )

            const fabricId = item.fabricId || 'milton'

            const selectedFabric =
              availableFabrics.find(
                (fabric) => fabric.id === fabricId
              ) ||
              availableFabrics.find(
                (fabric) => fabric.id === 'milton'
              ) ||
              availableFabrics[0]

            if (!selectedFabric) return null

            const selectedPrice = getFabricPrice(
              selectedFabric.id,
              collection
            )

            const finalUnitPrice = selectedPrice + surchargePerItem

            const itemImage =
              item.selectedImage ||
              item.colors?.find(
                (color) => color.name === item.color
              )?.image ||
              item.image

            return (
              <article
                key={`${item.id}-${item.color || ''}-${item.size || ''}-${fabricId}`}
                className="rounded-2xl border border-gray-200 bg-white p-4"
              >
                <div className="flex gap-4">
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                    {itemImage ? (
                      <img
                        src={itemImage}
                        alt={item.name || item.arabicName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">
                        لا توجد صورة
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-gray-900">
                      {item.arabicName || item.name}
                    </h2>

                    {item.color && (
                      <p className="mt-1 text-sm text-gray-500">
                        اللون: {item.color}
                      </p>
                    )}

                    {item.size && (
                      <p className="mt-1 text-sm text-gray-500">
                        المقاس: {item.size}
                      </p>
                    )}

                    <p className="mt-2 text-sm text-gray-500">
                      سعر القماش: {formatPrice(selectedPrice)}
                    </p>

                    {surchargePerItem > 0 && (
                      <p className="mt-1 text-sm font-semibold text-amber-700">
                        زيادة الوزن: +{formatPrice(surchargePerItem)}
                      </p>
                    )}

                    <p className="mt-2 font-bold text-[#4a5225]">
                      سعر القطعة النهائي: {formatPrice(finalUnitPrice)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeItem(
                        item.id,
                        item.color,
                        item.size,
                        fabricId
                      )
                    }
                    className="h-fit text-sm text-red-600 hover:text-red-800"
                  >
                    حذف
                  </button>
                </div>

                <div className="mt-5 border-t border-gray-100 pt-4">
                  <h3 className="mb-3 text-sm font-bold text-gray-800">
                    اختار نوع القماش
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {availableFabrics.map((fabric) => {
                      const isSelected =
                        fabric.id === selectedFabric.id

                      const fabricPrice = getFabricPrice(
                        fabric.id,
                        collection
                      )

                      return (
                        <button
                          key={fabric.id}
                          type="button"
                          onClick={() =>
                            updateFabric(
                              item.id,
                              item.color,
                              item.size,
                              fabricId,
                              fabric.id
                            )
                          }
                          className={`flex items-center justify-between rounded-xl border p-3 text-right transition ${
                            isSelected
                              ? 'border-black bg-gray-50 ring-1 ring-black'
                              : 'border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                isSelected
                                  ? 'border-black'
                                  : 'border-gray-400'
                              }`}
                            >
                              {isSelected && (
                                <span className="h-2 w-2 rounded-full bg-black" />
                              )}
                            </span>

                            <span className="text-sm font-semibold text-gray-800">
                              {fabric.name}
                            </span>
                          </span>

                          <span className="text-sm font-bold text-gray-900">
                            {formatPrice(fabricPrice + surchargePerItem)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                  <div>
                    <p className="mb-2 text-xs text-gray-500">
                      الكمية
                    </p>

                    <QuantitySelector
                      value={item.quantity}
                      onChange={(value) =>
                        updateQuantity(
                          item.id,
                          item.color,
                          item.size,
                          value,
                          fabricId
                        )
                      }
                    />
                  </div>

                  <div className="text-left">
                    <p className="text-xs text-gray-500">
                      إجمالي المنتج بعد الزيادة
                    </p>

                    <p className="mt-1 font-bold text-[#4a5225]">
                      {formatPrice(finalUnitPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}

          <button
            type="button"
            onClick={clearCart}
            className="text-sm font-semibold text-red-600 hover:text-red-800"
          >
            إفراغ السلة
          </button>
        </div>

        {/* ملخص الطلب */}
        <aside className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="mb-5 text-lg font-bold text-gray-900">
            ملخص الطلب
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-600">
                عدد القطع
              </span>
              <span className="font-semibold text-gray-900">
                {totalQuantity}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-600">
                إجمالي المنتجات
              </span>
              <span className="font-semibold text-gray-900">
                {formatPrice(subtotal)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-600">
                زيادة الوزن
              </span>
              <span className="font-semibold text-amber-700">
                {formatPrice(weightSurcharge)}
              </span>
            </div>

            <div className="rounded-xl bg-gray-50 p-3 text-sm leading-6 text-gray-600">
              رسوم الشحن يتم تحديدها حسب المحافظة في صفحة إتمام الطلب.
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-gray-900">
                  الإجمالي قبل الشحن
                </span>

                <span className="text-xl font-bold text-[#4a5225]">
                  {formatPrice(totalBeforeDelivery)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBeginCheckout}
            className="mt-6 w-full rounded-xl bg-[#4a5225] px-5 py-4 font-bold text-white transition hover:bg-[#bea642]"
          >
            إتمام الطلب
          </button>

          <button
            type="button"
            onClick={() => navigate('/products')}
            className="mt-3 w-full rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            متابعة التسوق
          </button>
        </aside>
      </div>
    </section>
  )
}
