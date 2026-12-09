
const PRODUCT_IMAGES = {
  t1: [{ file: 'winter-01.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896221/WhatsApp_Image_2026-11-28_at_9.42.12_PM_3_lgsvmb.jpg' }],
  t2: [{ file: 'winter-02.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896222/WhatsApp_Image_2026-11-28_at_9.42.13_PM_ltan4t.jpg' }],
  t3: [{ file: 'winter-03.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896222/WhatsApp_Image_2026-11-28_at_9.42.14_PM_sh3mb8.jpg' }],
  t4: [{ file: 'winter-04.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896221/WhatsApp_Image_2026-11-28_at_9.42.13_PM_2_v7h5db.jpg' }],
  t5: [{ file: 'winter-05.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896220/WhatsApp_Image_2026-11-28_at_9.42.13_PM_3_i6bxma.jpg' }],
  t6: [{ file: 'winter-06.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896220/WhatsApp_Image_2026-11-28_at_9.42.13_PM_4_q8bokr.jpg' }],
  t7: [{ file: 'winter-07.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896219/WhatsApp_Image_2026-11-28_at_9.42.13_PM_1_uxvpgs.jpg' }],
  t8: [{ file: 'winter-08.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896218/WhatsApp_Image_2026-11-28_at_9.42.13_PM_5_ysngmp.jpg' }],
  t9: [{ file: 'winter-09.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795896217/WhatsApp_Image_2026-11-28_at_9.42.13_PM_6_ehe5ut.jpg' }],
  t10: [{ file: 'winter-10.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895160/WhatsApp_Image_2026-11-28_at_9.42.09_PM_3_nxqzbh.jpg' }],
  t11: [{ file: 'winter-11.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895160/WhatsApp_Image_2026-11-28_at_9.42.09_PM_2_prkp5q.jpg' }],
  t12: [{ file: 'winter-12.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895160/WhatsApp_Image_2026-11-28_at_9.42.09_PM_4_egtddp.jpg' }],
  t13: [{ file: 'winter-13.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895159/WhatsApp_Image_2026-11-28_at_9.42.10_PM_kcorxs.jpg' }],
  t14: [{ file: 'winter-14.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895158/WhatsApp_Image_2026-11-28_at_9.42.10_PM_2_euapwy.jpg' }],
  t15: [{ file: 'winter-15.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895159/WhatsApp_Image_2026-11-28_at_9.42.10_PM_3_dq6raf.jpg' }],
  t16: [{ file: 'winter-16.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895158/WhatsApp_Image_2026-11-28_at_9.42.09_PM_5_ysdc9f.jpg' }],
  t17: [{ file: 'winter-17.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895158/WhatsApp_Image_2026-11-28_at_9.42.10_PM_1_qplqqo.jpg' }],
  t18: [{ file: 'winter-18.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895157/WhatsApp_Image_2026-11-28_at_9.42.11_PM_2_s7nszf.jpg' }],
  t19: [{ file: 'winter-19.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895156/WhatsApp_Image_2026-11-28_at_9.42.11_PM_3_h391sm.jpg' }],
  t20: [{ file: 'winter-20.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895156/WhatsApp_Image_2026-11-28_at_9.42.11_PM_aw92ik.jpg' }],
  t21: [{ file: 'winter-21.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895156/WhatsApp_Image_2026-11-28_at_9.42.08_PM_vghpe7.jpg' }],
  t22: [{ file: 'winter-22.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895155/WhatsApp_Image_2026-11-28_at_9.42.09_PM_1_ybmkqe.jpg' }],
  t23: [{ file: 'winter-23.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895156/WhatsApp_Image_2026-11-28_at_9.42.09_PM_pvxmrp.jpg' }],
  t24: [{ file: 'winter-24.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795895155/WhatsApp_Image_2026-11-28_at_9.42.11_PM_1_y2udbb.jpg' }],

  'kids-1': [{ file: 'kids-01.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795898727/WhatsApp_Image_2026-11-28_at_9.42.14_PM_1_egllks.jpg' }],
  'kids-2': [{ file: 'kids-02.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795901208/WhatsApp_Image_2026-11-28_at_9.42.14_PM_2_fmbjiz.jpg' }],
  'kids-3': [{ file: 'kids-03.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1795901209/WhatsApp_Image_2026-11-28_at_9.42.14_PM_3_xxjsjq.jpg' }],
  'kids-4': [{ file: 'kids-04.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796840207/935544382_1470069365301482_1472072771587642779_n_vmyncy.jpg' }],
  'kids-5': [{ file: 'kids-05.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796840207/932884681_1470069601968125_2398492103181966956_n_m9spgi.jpg' }],
  'kids-6': [{ file: 'kids-06.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796840207/933502451_1470069508634801_2983136107088980076_n_gchvft.jpg' }],
  'kids-7': [{ file: 'kids-07.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796840207/933308199_1470069428634809_5013034869232759302_n_hzwpnn.jpg' }],

  'women-1': [{ file: 'women-01.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796850071/WhatsApp_Image_2026-12-09_at_10.56.27_PM_ww5zbs.jpg' }],
  'women-2': [{ file: 'women-02.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796850069/WhatsApp_Image_2026-12-09_at_10.56.27_PM_1_a6ljun.jpg' }],
  'women-3': [{ file: 'women-03.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796850069/WhatsApp_Image_2026-12-09_at_10.56.27_PM_2_ssnuwy.jpg' }],
  'women-4': [{ file: 'women-04.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796850070/WhatsApp_Image_2026-12-09_at_10.56.27_PM_5_aluoap.jpg' }],
  'women-5': [{ file: 'women-05.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796850071/WhatsApp_Image_2026-12-09_at_10.56.27_PM_3_zluzac.jpg' }],
  'women-6': [{ file: 'women-06.jpg', color: 'Default', src: 'https://res.cloudinary.com/dillnn4li/image/upload/v1796850071/WhatsApp_Image_2026-12-09_at_10.56.27_PM_4_ewylfk.jpg' }],
}

export function getImageGroups() {
  return PRODUCT_IMAGES
}

export function findGroupForProduct(product) {
  if (!product?.id) return null

  const key = String(product.id).toLowerCase()

  if (!PRODUCT_IMAGES[key]) return null

  return {
    key,
    images: PRODUCT_IMAGES[key],
  }
}

export default {
  getImageGroups,
  findGroupForProduct,
}
