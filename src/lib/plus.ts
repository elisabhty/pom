// Pom+ : RevenueCat dans l'appli iPhone (clé publique dans .env : VITE_RC_IOS_KEY). Sur le web, un simple aperçu sans paiement.
import { useEffect, useState } from 'react'
import { isNative } from './native'
import { set, useStore } from './store'
export type Offer = { id: 'year' | 'month'; price: string; perMonth?: string; trial: boolean; raw?: unknown }
const KEY = import.meta.env.VITE_RC_IOS_KEY as string | undefined
export const storeReady = isNative && !!KEY
export const PREVIEW = { year: 39.99, month: 6.99 } // prix montrés tant que la boutique n'est pas branchée
const rc = async () => (await import('@revenuecat/purchases-capacitor')).Purchases
type Info = { entitlements: { active: Record<string, unknown> } }
const apply = (i: Info) => { const on = !!i.entitlements.active['plus']; set({ plus: on }); return on }
export async function startPlus() { if (!storeReady) return; try { const P = await rc(); await P.configure({ apiKey: KEY! }); apply((await P.getCustomerInfo()).customerInfo as unknown as Info); await P.addCustomerInfoUpdateListener((i) => { apply(i as unknown as Info) }) } catch { /* hors ligne : on garde le dernier état connu */ } }
export async function offers(lang: string): Promise<Offer[]> {
  if (storeReady) try {
    const P = await rc(); const o = (await P.getOfferings()).current; const out: Offer[] = []
    if (o?.annual) { const p = o.annual.product; const elig = await P.checkTrialOrIntroductoryPriceEligibility({ productIdentifiers: [p.identifier] }).catch(() => ({} as Record<string, { status: number }>)); out.push({ id: 'year', price: p.priceString, perMonth: p.pricePerMonthString ?? undefined, trial: !!p.introPrice && p.introPrice.price === 0 && (elig as Record<string, { status: number }>)[p.identifier]?.status !== 1, raw: o.annual }) }
    if (o?.monthly) out.push({ id: 'month', price: o.monthly.product.priceString, trial: false, raw: o.monthly })
    if (out.length) return out
  } catch { /* on montre l'aperçu */ }
  const f = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: lang === 'fr' ? 'EUR' : 'USD' })
  return [{ id: 'year', price: f.format(PREVIEW.year), perMonth: f.format(Math.floor((PREVIEW.year / 12) * 100) / 100), trial: true }, { id: 'month', price: f.format(PREVIEW.month), trial: false }]
}
/** Les deux prix, pour les dire avant qu'on touche. */
export function usePrix() { const lang = useStore((s) => s.lang); const [p, setP] = useState<[string, string] | null>(null); useEffect(() => { let on = true; void offers(lang).then((o) => { const m = o.find((x) => x.id === 'month')?.price, y = o.find((x) => x.id === 'year')?.price; if (on) setP(m && y ? [m, y] : null) }); return () => { on = false } }, [lang]); return p }
export async function buy(o: Offer): Promise<'ok' | 'cancel' | 'error'> {
  if (!storeReady) { if (isNative) return 'error'; set({ plus: true }); return 'ok' }
  try { const P = await rc(); const r = await P.purchasePackage({ aPackage: o.raw as never }); return apply(r.customerInfo as unknown as Info) ? 'ok' : 'error' } catch (e) { return (e as { userCancelled?: boolean }).userCancelled || /cancel/i.test(String((e as Error)?.message)) ? 'cancel' : 'error' }
}
export async function restore() { if (!storeReady) return; const P = await rc(); apply((await P.restorePurchases()).customerInfo as unknown as Info) }
export async function manage() { if (!storeReady) return; const P = await rc(); const u = (await P.getCustomerInfo()).customerInfo.managementURL; window.open(u ?? 'https://apps.apple.com/account/subscriptions', '_blank') }
