/**
 * True for product-owned size chart objects in the product image bucket.
 * Covers `size-charts/<id>/…` and older `<id>/size-chart/…` uploads.
 */
export function isProductSizeChartObject(
  path: string | null | undefined,
): boolean {
  if (!path) return false
  if (path.startsWith('/') || path.startsWith('http://') || path.startsWith('https://')) {
    return false
  }
  return path.startsWith('size-charts/') || path.includes('/size-chart/')
}
