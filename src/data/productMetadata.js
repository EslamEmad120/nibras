
export const PRODUCT_FABRICS = [
  {
    id: 'mixed',
    name: 'مخلوط',
    price: 450,
    menPrice: 450,
    womenPrice: 450,
    kidsPrice: 370,
  },
  {
    id: 'milton',
    name: 'ميلتون',
    price: 650,
    menPrice: 650,
    womenPrice: 650,
    kidsPrice: 500,
  },
  {
    id: 'milton-zipper',
    name: 'ميلتون سوستة',
    price: 680,
    menPrice: 680,
    womenPrice: 680,
    kidsPrice: null,
  },
]

export function getFabricPrice(fabricId, collection = 'men') {
  const fabric = PRODUCT_FABRICS.find(
    (item) => item.id === fabricId
  )

  if (!fabric) return 0

  if (collection === 'kids') {
    return fabric.kidsPrice ?? 0
  }

  if (collection === 'women') {
    return fabric.womenPrice ?? fabric.menPrice ?? fabric.price ?? 0
  }

  return fabric.menPrice ?? fabric.price ?? 0
}

export function getAvailableFabrics(collection = 'men') {
  return PRODUCT_FABRICS.filter(
    (fabric) => getFabricPrice(fabric.id, collection) > 0
  )
}

export const PRODUCT_METADATA = {
  t1: { name: 'Winter Collection 01', arabicName: 'هودي الأبطال', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: true },
  t2: { name: 'Winter Collection 02', arabicName: 'أخلاقك عنوانك', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: true },
  t3: { name: 'Winter Collection 03', arabicName: 'غرباء', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t4: { name: 'Winter Collection 04', arabicName: 'كل مر سيمر', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: true },
  t5: { name: 'Winter Collection 05', arabicName: 'شتاء', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t6: { name: 'Winter Collection 06', arabicName: 'قسورة', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t7: { name: 'Winter Collection 07', arabicName: 'خالف هواك', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t8: { name: 'Winter Collection 08', arabicName: 'غرباء', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t9: { name: 'Winter Collection 09', arabicName: 'سكون', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t10: { name: 'Winter Collection 10', arabicName: 'أخلاقك عنوانك', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t11: { name: 'Winter Collection 11', arabicName: 'كفاية حركات حمصي', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t12: { name: 'Winter Collection 12', arabicName: 'كل مر سيمر', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t13: { name: 'Winter Collection 13', arabicName: 'إنما الإنسان أثر', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t14: { name: 'Winter Collection 14', arabicName: 'لا تقنع بما دون النجوم', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t15: { name: 'Winter Collection 15', arabicName: 'شتاء', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t16: { name: 'Winter Collection 16', arabicName: 'الصبر جميل', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t17: { name: 'Winter Collection 17', arabicName: 'غرباء', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t18: { name: 'Winter Collection 18', arabicName: 'سكون', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t19: { name: 'Winter Collection 19', arabicName: 'هتعدي', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t20: { name: 'Winter Collection 20', arabicName: 'افرد جناحك', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t21: { name: 'Winter Collection 21', arabicName: 'لا أبرح حتى أبلغ', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t22: { name: 'Winter Collection 22', arabicName: 'كن أنت', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t23: { name: 'Winter Collection 23', arabicName: 'خالف هواك', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },
  t24: { name: 'Winter Collection 24', arabicName: 'لا أبرح حتى أبلغ', price: 600, currency: 'EGP', category: 'Winter Collection', collection: 'men', featured: false },

  'kids-1': { name: 'Kids Collection 01', arabicName: 'لا تقنع بما دون النجوم', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },
  'kids-2': { name: 'Kids Collection 02', arabicName: 'إنما الإنسان أثر', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },
  'kids-3': { name: 'Kids Collection 03', arabicName: 'زين', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },
  'kids-4': { name: 'Kids Collection 04', arabicName: 'مغامر صغير', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },
  'kids-5': { name: 'Kids Collection 05', arabicName: 'أنت بطل حياتك', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },
  'kids-6': { name: 'Kids Collection 06', arabicName: 'ستكون يوماً ما تريد', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },
  'kids-7': { name: 'Kids Collection 07', arabicName: 'على قدر حلمك تتسع الأرض', price: 600, currency: 'EGP', category: 'Kids Collection', collection: 'kids', featured: false },

  'women-1': { name: 'Women Collection 01', arabicName: 'يقين', price: 600, currency: 'EGP', category: 'Women Collection', collection: 'women', featured: false },
  'women-2': { name: 'Women Collection 02', arabicName: 'هتعدي', price: 600, currency: 'EGP', category: 'Women Collection', collection: 'women', featured: false },
  'women-3': { name: 'Women Collection 03', arabicName: 'افرد جناحك', price: 600, currency: 'EGP', category: 'Women Collection', collection: 'women', featured: false },
  'women-4': { name: 'Women Collection 04', arabicName: 'يتعافى المرء بالقهوة', price: 600, currency: 'EGP', category: 'Women Collection', collection: 'women', featured: false },
  'women-5': { name: 'Women Collection 05', arabicName: 'قهوة', price: 600, currency: 'EGP', category: 'Women Collection', collection: 'women', featured: false },
  'women-6': { name: 'Women Collection 06', arabicName: 'قهوة 2', price: 600, currency: 'EGP', category: 'Women Collection', collection: 'women', featured: false },
}

export function getProductMetadataForKey(key) {
  return PRODUCT_METADATA[key] || {}
}
