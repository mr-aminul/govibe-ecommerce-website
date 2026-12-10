import { Suspense } from 'react'
import { toStoreListingProducts } from '@/lib/catalog/listing-product'
import { ShopPage } from '@/components/pages/ShopPage'
import {
  listStoreCategories,
  listStoreProducts,
} from '@/lib/catalog/queries'
import { getNavigationContent } from '@/lib/website/queries'

export const metadata = {
  title: 'Shop',
  description:
    "Men's bags for every Dhaka day — backpacks, crossbodies, messengers, weekenders & slings.",
}

export default async function Shop() {
  const [products, categories, navigation] = await Promise.all([
    listStoreProducts(),
    listStoreCategories(),
    getNavigationContent(),
  ])

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center text-mute">
          Loading shop…
        </div>
      }
    >
      <ShopPage
        products={toStoreListingProducts(products)}
        categories={categories}
        navigation={navigation}
      />
    </Suspense>
  )
}
