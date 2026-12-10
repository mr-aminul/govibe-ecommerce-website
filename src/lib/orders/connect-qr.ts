import QRCode from 'qrcode'

/** Absolute URL encoded in invoice QR codes. */
export function connectPageUrl(): string {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'https://govibe.com.bd'
  return `${base}/connect`
}

/** Compact SVG QR for thermal / A4 invoices. */
export async function connectQrSvg(size = 112): Promise<string> {
  return QRCode.toString(connectPageUrl(), {
    type: 'svg',
    margin: 1,
    width: size,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0a0a0a',
      light: '#ffffff',
    },
  })
}
