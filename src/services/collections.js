export const COLLECTION_CATEGORIES = [
  {
    id: 'men',
    name: 'رجالي',
    products: Array.from({ length: 24 }, (_, index) => ({
      id: `t${index + 1}`,
      imageKey: `t${index + 1}`,
    })),
  },
  {
    id: 'women',
    name: 'نساء',
    products: [],
  },
  {
    id: 'kids',
    name: 'أطفال',
    products: [
      {
        id: 'kids-1',
        imageKey: 'kids-1',
      },
    ],
  },
]

export default COLLECTION_CATEGORIES