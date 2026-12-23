import { useState } from 'react'
import { useCart } from '../context/CartContext'
import { createOrder } from '../services/ordersService'
import { BRAND } from '../config/config'
import { formatPrice } from '../utils/formatters'
import { trackEvent } from '../utils/metaPixel'
import { trackGA, getGAItems } from '../utils/analytics'

const GOVERNORATES = [
  'القاهرة',
  'الإسكندرية',
  'الجيزة',
  'القليوبية',
  'البحيرة',
  'مطروح',
  'كفر الشيخ',
  'الغربية',
  'المنوفية',
  'الدقهلية',
  'دمياط',
  'الشرقية',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'شمال سيناء',
  'جنوب سيناء',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'قنا',
  'الأقصر',
  'أسوان',
  'البحر الأحمر',
  'الوادي الجديد',
]

function getDeliveryFees(governorate) {
  if (!governorate) return null
  if (governorate === 'القاهرة') return 90
  if (governorate === 'الإسكندرية') return 50

  return 100
}

export default function Checkout() {
  const {
    items,
    subtotal,
    clearCart,
    customerWeight,
    surchargePerItem,
    weightSurcharge,
    totalQuantity,
  } = useCart()

  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    governorate: '',
    height: '',
    notes: '',
  })

  const delivery = getDeliveryFees(form.governorate)

  const weight = Number(customerWeight)

  const validWeight =
    customerWeight !== '' &&
    Number.isFinite(weight) &&
    weight > 0

  const total = subtotal + weightSurcharge + (delivery ?? 0)

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))

    if (field === 'governorate' && value && value !== form.governorate) {
      const analyticsItems = items.map((item) => ({
        ...item,
        price: Number(item.price || 0) + surchargePerItem,
      }))

      trackGA('add_shipping_info', {
        currency: 'EGP',
        value: subtotal + weightSurcharge,
        shipping_tier: value,
        items: getGAItems(analyticsItems),
      })
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!items.length) {
      alert('السلة فارغة')
      return
    }

    if (!validWeight) {
      alert('من فضلك ارجع للسلة وأدخل وزنك')
      return
    }

    if (delivery === null) {
      alert('من فضلك اختار المحافظة')
      return
    }

    if (
      !Number.isFinite(Number(form.height)) ||
      Number(form.height) <= 0
    ) {
      alert('من فضلك أدخل طول صحيح')
      return
    }

    setLoading(true)

    try {
      const orderItems = items.map((item) => {
        const basePrice = Number(item.price || 0)
        const finalUnitPrice = basePrice + surchargePerItem

        return {
          ...item,
          basePrice,
          weightSurcharge: surchargePerItem,
          price: finalUnitPrice,
          finalUnitPrice,
          totalItemPrice:
            finalUnitPrice * Number(item.quantity || 1),
        }
      })

      const finalWeightSurcharge =
        orderItems.reduce(
          (sum, item) =>
            sum + item.weightSurcharge * item.quantity,
          0
        )

      const finalPrice =
        subtotal + finalWeightSurcharge + delivery

      const payload = {
        customerName: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        governorate: form.governorate,
        weight,
        height: Number(form.height),
        notes: form.notes.trim(),
        items: orderItems,
        totalQuantity,
        totalPrice: subtotal,
        weightSurcharge: finalWeightSurcharge,
        deliveryFees: delivery,
        finalPrice,
        currency: 'EGP',
        createdAt: new Date().toISOString(),
      }

      // لا نسجل purchase إلا بعد أن يؤكد createOrder نجاح حفظ الطلب.
      const savedOrder = await createOrder(payload)

      if (!savedOrder?.id) {
        throw new Error('Order was created without a valid order ID')
      }

      // GA4: طلب مسجل في النظام، وليس إثباتاً على إتمام الدفع أو التسليم.
      try {
        trackGA('purchase', {
          transaction_id: String(savedOrder.id),
          currency: 'EGP',
          value: orderItems.reduce(
            (sum, item) => sum + Number(item.totalItemPrice || 0),
            0
          ),
          shipping: delivery,
          items: getGAItems(orderItems),
        })
      } catch (analyticsError) {
        console.error('Google Analytics Purchase tracking error:', analyticsError)
      }

      // Meta Pixel: الإبقاء على التتبع الحالي دون تغيير.
      try {
        trackEvent('Purchase', {
          value: finalPrice,
          currency: 'EGP',
          eventID: savedOrder.id,
        })
      } catch (pixelError) {
        console.error('Meta Pixel Purchase tracking error:', pixelError)
      }

      const lines = []

      lines.push('مرحباً، أريد إتمام الطلب التالي:')
      lines.push('')

      orderItems.forEach((item) => {
        lines.push(
          `• ${item.arabicName || item.name}` +
          ` | القماش: ${item.fabricName || '-'}` +
          ` | اللون: ${item.color || '-'}` +
          ` | المقاس: ${item.size || '-'}` +
          ` | الكمية: ${item.quantity}` +
          ` | السعر الأساسي: ${formatPrice(item.basePrice, 'EGP')}` +
          ` | زيادة الوزن: ${formatPrice(item.weightSurcharge, 'EGP')}` +
          ` | سعر القطعة النهائي: ${formatPrice(item.finalUnitPrice, 'EGP')}`
        )
      })

      lines.push('')
      lines.push(`الاسم: ${form.name}`)
      lines.push(`الهاتف: ${form.phone}`)
      lines.push(`المحافظة: ${form.governorate}`)
      lines.push(`العنوان بالتفصيل: ${form.address}`)
      lines.push(`الوزن: ${weight} كجم`)
      lines.push(`الطول: ${form.height} سم`)
      lines.push(`ملاحظات: ${form.notes || '-'}`)

      lines.push('')
      lines.push(`عدد القطع: ${totalQuantity}`)
      lines.push(`إجمالي المنتجات: ${formatPrice(subtotal, 'EGP')}`)
      lines.push(`زيادة الوزن: ${formatPrice(finalWeightSurcharge, 'EGP')}`)
      lines.push(`رسوم الشحن: ${formatPrice(delivery, 'EGP')}`)
      lines.push(`الإجمالي النهائي: ${formatPrice(finalPrice, 'EGP')}`)

      const message = encodeURIComponent(lines.join('\n'))

      const whatsappUrl = `https://wa.me/${BRAND.whatsappNumber.replace(
        /[^0-9]/g,
        ''
      )}?text=${message}`

      clearCart()

      window.location.href = whatsappUrl
    } catch (err) {
      console.error(err)
      alert('حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f2] pt-24 pb-24">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-[#4a5225]">
            إتمام الطلب
          </h1>

          <p className="mt-3 text-gray-500">
            أدخل بياناتك لإرسال الطلب عبر واتساب
          </p>
        </div>

        {!items.length ? (
          <div className="rounded-3xl border border-[#e5dcc3] bg-white p-8 text-center text-[#4a5225]">
            السلة فارغة. أضف منتجات قبل إتمام الطلب.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">

            <input
              required
              placeholder="الاسم بالكامل"
              className="w-full rounded-2xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
            />

            <input
              required
              type="tel"
              placeholder="رقم الهاتف"
              className="w-full rounded-2xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
            />

            <div>
              <label className="mb-2 block font-medium text-[#4a5225]">
                الوزن بالكيلو
              </label>

              <div className="rounded-2xl border border-[#e5dcc3] bg-gray-50 p-4 text-[#4a5225]">
                {validWeight ? `${weight} كجم` : 'لم يتم إدخال الوزن'}

                {validWeight && weight >= 90 && (
                  <p className="mt-2 text-sm font-semibold text-amber-700">
                    سيتم إضافة 50 جنيهًا لكل قطعة بسبب الوزن.
                  </p>
                )}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                يمكنك تعديل الوزن من صفحة السلة.
              </p>
            </div>

            <select
              required
              className="w-full rounded-2xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
              value={form.governorate}
              onChange={(e) => updateField('governorate', e.target.value)}
            >
              <option value="">اختار المحافظة</option>

              {GOVERNORATES.map((governorate) => (
                <option key={governorate} value={governorate}>
                  {governorate}
                </option>
              ))}
            </select>

            {delivery !== null && (
              <div className="rounded-xl bg-gray-50 p-4 text-sm text-[#4a5225]">
                رسوم الشحن: {formatPrice(delivery, 'EGP')}
              </div>
            )}

            <textarea
              required
              rows={4}
              placeholder="العنوان بالتفصيل (الشارع، رقم العقار، الدور، علامة مميزة...)"
              className="w-full rounded-2xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
            />

            <div>
              <label className="mb-2 block font-medium text-[#4a5225]">
                الطول بالسنتيمتر
              </label>

              <input
                required
                type="number"
                min="1"
                step="1"
                placeholder="مثال: 175"
                className="w-full rounded-2xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
                value={form.height}
                onChange={(e) => updateField('height', e.target.value)}
              />
            </div>

            <textarea
              rows={5}
              placeholder="ملاحظات إضافية (اختياري)"
              className="w-full rounded-2xl border border-[#e5dcc3] bg-white p-4 text-[#4a5225] outline-none transition focus:border-[#bea642] focus:ring-2 focus:ring-[#bea642]/20"
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
            />

            {/* ملخص الطلب */}
            <div className="rounded-3xl border border-[#e5dcc3] bg-white p-8 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-[#4a5225]">
                ملخص الطلب
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between text-gray-600">
                  <span>عدد القطع</span>
                  <span>{totalQuantity}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>إجمالي المنتجات</span>
                  <span>{formatPrice(subtotal, 'EGP')}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>زيادة الوزن</span>
                  <span>{formatPrice(weightSurcharge, 'EGP')}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>رسوم الشحن</span>
                  <span>
                    {delivery === null
                      ? 'اختر المحافظة'
                      : formatPrice(delivery, 'EGP')}
                  </span>
                </div>

                <hr className="border-[#e5dcc3]" />

                <div className="flex justify-between text-xl font-bold text-[#4a5225]">
                  <span>الإجمالي النهائي</span>
                  <span>{formatPrice(total, 'EGP')}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={
                loading ||
                delivery === null ||
                !validWeight
              }
              className="mt-8 w-full rounded-full bg-[#4a5225] py-4 font-bold text-white transition duration-300 hover:bg-[#bea642] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading
                ? 'جارٍ إرسال الطلب...'
                : 'إرسال الطلب عبر واتساب'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
