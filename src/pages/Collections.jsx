
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { setTitle } from '../utils/seo';

const collections = [
  {
    id: 'men',
    title: 'الكوليكشن الرجالي',
    subtitle: 'اكتشف أحدث قطع نبراس الرجالية',
    icon: '👔',
    available: true,
    link: '/shop?collection=men',
  },
  {
    id: 'women',
    title: 'الكوليكشن الحريمي',
    subtitle: 'قريبًا — تشكيلتنا النسائية',
    icon: '👗',
    available: false,
  },
  {
    id: 'kids',
    title: 'كوليكشن الأطفال',
    subtitle: 'اكتشف أحدث قطع نبراس للأطفال',
    icon: '🧸',
    available: true,
    link: '/shop?collection=kids',
  },
];

export default function Collections() {
  useEffect(() => {
    setTitle('نبراس | الكوليكشن');
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#faf8f2] px-6 py-20"
    >
      <div className="mx-auto max-w-7xl">

        <header className="mb-16 text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.3em] text-[#bea642]">
            NEBRAS COLLECTIONS
          </span>

          <h1 className="mt-5 text-4xl font-bold text-[#4a5225] md:text-5xl">
            كوليكشن نبراس
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-gray-600">
            اختار القسم اللي يناسبك واكتشف تشكيلتنا الجديدة.
          </p>
        </header>

        <div className="grid gap-8 md:grid-cols-3">
          {collections.map((item) => (
            <article
              key={item.id}
              className="group flex min-h-[340px] flex-col items-center justify-center rounded-[32px] border border-[#e9e3d4] bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#f7f3e9] text-5xl transition group-hover:bg-[#bea642]/20">
                {item.icon}
              </div>

              <h2 className="mt-7 text-2xl font-bold text-[#4a5225]">
                {item.title}
              </h2>

              <p className="mt-3 leading-7 text-gray-500">
                {item.subtitle}
              </p>

              {item.available ? (
                <Link
                  to={item.link}
                  className="mt-8 rounded-full bg-[#4a5225] px-9 py-3.5 font-semibold text-white transition hover:bg-[#bea642]"
                >
                  استكشف الكوليكشن
                </Link>
              ) : (
                <span className="mt-8 rounded-full bg-gray-100 px-9 py-3.5 font-semibold text-gray-400">
                  قريبًا
                </span>
              )}
            </article>
          ))}
        </div>

      </div>
    </main>
  );
}
