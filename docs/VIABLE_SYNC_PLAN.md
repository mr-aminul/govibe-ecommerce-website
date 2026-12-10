# GoVibe ← Viable sync plan

**Purpose:** Bring GoVibe up to Viable’s product behaviour without wiping GoVibe’s own brand, bag catalog, or isolation.

**Snapshot date:** 2026-12-10  
**Repos:** Viable ~119 commits · GoVibe 4 commits (last GoVibe change 2026-11-11)  
**Rule:** Port feature-by-feature. Never copy whole folders or overwrite GoVibe identity files.

**Locked decision (2026-12-10):** Functionality matches Viable **exactly** (including pre-order advance ৳500, offer ranking, import, invoices, speed, ops patterns). Only brand, visual design, product category copy, and isolation (API/cookies/buckets/ports) stay GoVibe-specific. Do not pause for product questions.

---

## How we will work

1. One phase (or one item) at a time.
2. Keep GoVibe names: `govibe-*` cookies, buckets, API key header, ports, brand, bag copy.
3. Merge by hand into files GoVibe already customized (Header, ProductPage, ShopPage, deploy script, etc.).
4. After each money or stock change: smoke-test checkout / admin order create.
5. Migrations run only against the **GoVibe** database, never Viable’s.

---

## Keep in GoVibe (do not overwrite)

| Feature | Why |
|--------|-----|
| Menu / navigation editor | GoVibe-only; drives header, footer, shop departments |
| Related products **auto** (best sellers) | GoVibe-only |
| Size chart **modal** + bag size chart data | Bag-specific; Viable is footwear |
| Product image hover magnifier | GoVibe-only |
| Logo trim on upload | GoVibe-only |
| TLS / RPC fallback helpers | GoVibe hardening |
| Stronger storefront cache purge after admin saves | Keep |
| Checkout city error + 15s timeout messaging | Keep when merging Pathao lazy-load |
| Smoke test scripts | Keep |
| Bag rebrand / category migrations | Keep |
| Higher upload limits (images 20MB, hero video 24MB) | Do not adopt Viable’s lower caps |
| Brand files | `brand.ts`, logos, favicons, bag tiles, `.env*`, `govibe-web` ports/service |

---

## Phase A — Money / delivery correctness

| # | Item | What people notice | Key pieces | Risk | Status |
|---|------|--------------------|------------|------|--------|
| A1 | Suburb delivery undercharge fix | Outside-Dhaka customers stop getting the cheap Dhaka rate | `lib/orders/delivery-rates.ts`, Pathao price + orders API (pass `city_id`; only city `1` = inside Dhaka) | Low (money) | Done |
| A2 | Pathao timeouts + city cache | Checkout still works when Pathao is slow | `lib/pathao.ts`, `api/pathao/cities` — keep GoVibe TLS | Low | Done |
| A3 | bKash production paths + clearer fail copy | Live bKash + official cancel/fail wording | `lib/payments/bkash.ts`, settings, checkout, callback | Med–High | Done (needs `BKASH_ENABLED=true` to show at checkout) |

**Also (tiny):** Raise Next body size for hero video so GoVibe’s 24MB allowance actually works (`next.config.ts` `middlewareClientMaxBodySize` / upload limit ≥ 26mb). **Done.**

---

## Phase B — Staff operations

| # | Item | What staff notice | Key pieces | Risk | Status |
|---|------|-------------------|------------|------|--------|
| B1 | Add / import orders | Messenger / WhatsApp / phone / shop orders via form, CSV, or sheet; product picker; shipping override; “already paid”; **Discount ৳** | `admin/orders/import`, BulkOrdersSheet, ManualOrderForm, OrderItemPicker, `lib/orders/import*`, actions | Med (creates orders / stock) | Done (needs migration `20261116120000_order_channel.sql` run on GoVibe DB; pre-order lines added when C3 lands) |
| B2 | Order channel | Channel column + filters + stats; shop walk-ins not sent to Pathao | Migration `20261116120000_order_channel.sql`, OrdersTable/Filters/StatCards, export | Low–Med | Done (same migration) |
| B3 | Invoice print | 80mm thermal + A4 with photos + QR; bulk print | `admin/(print)/**`, invoice components, `qrcode` package | Low–Med | Done (QR → `NEXT_PUBLIC_SITE_URL`/connect, fallback govibe.com.bd) |
| B4 | Global size chart + special instructions | Website → Size chart; product “Global vs own”; tip text under buy buttons | Migration `2026120812*`, SizeGuideDrawer + merge with GoVibe SizeChartModal; **keep bag chart** | Low–Med | Done (needs both `20261208*` migrations on GoVibe DB before deploy) |
| B5 | Simpler offers admin | Calmer forms; newest live offer wins (not priority number) | CampaignForm, PromoForm, AdminDateTimePicker, campaign/promo rules | Med (changes which offer wins) | Done |
| B6 | Admin density polish | Compact filters, icon actions, better toasts | OrdersFilters, OrderAdminActions, ToastHost, etc. | Low | Done (GoVibe black “Cancel” button colour kept) |

**Brand traps for B3:** rewrite QR / copy from `viable.fashion` / “Viable” to GoVibe domain + name (`lib/orders/connect-qr.ts`, invoice strings).

**Note:** `20261208140000_product_size_chart_table.sql` + table editor look unused in Viable UI — port only if queries require the column; otherwise skip dead UI.

---

## Phase C — Shopper experience

| # | Item | What shoppers notice | Key pieces | Risk | Status |
|---|------|----------------------|------------|------|--------|
| C1 | Faster first load | Logo cover, delayed hero video, sections load on scroll, shop “Show more”, lighter cards/tracking | BrandBootSplash (restyle B/W), DeferWhenVisible, Home/Shop/ProductCard, listing helpers — **GoVibe fonts/images, not Viable’s** | Low–Med | Done |
| C2 | Product gallery + colour URLs | Full-width mobile gallery; `?color=` links; cleaner chrome | ProductPage — **keep magnifier + related-auto** | Low | Done |
| C3 | Pre-order | Any product can be marked pre-orderable; sold-out sizes bookable with advance (Viable: ৳500 bKash); shop filter; staff tag; no stock deduct | Migration `20261112120000_preorder.sql`, `lib/orders/preorder.ts`, cart/checkout/PDP/admin | **High** | Done (needs migration `20261112120000_preorder.sql`) |
| C4 | Ribbon + multi popups | Sliding top ribbon; up to 10 popups in sequence | Header (merge with nav editor), MarketingPopup, website types/merge | Med | Done |
| C5 | `/connect` page | Receipt QR → Stay connected (web / FB / IG / WhatsApp) | `app/connect`, ConnectPage, channel icons — fix “Hi Viable” + fill GoVibe social links | Low | Done (uses Website → Site settings social links) |
| C6 | Better ad tracking | Wishlist / search / payment events + rounded money | `lib/analytics/events.ts` + call sites | Low | Done |
| C7 | Small polish | WhatsApp bubble, footer mobile links, no sideways scroll | WhatsAppBubble, Footer, globals | Low | Done |

---

## Phase D — Ops / hosting

| # | Item | Notes | Risk | Status |
|---|------|-------|------|--------|
| D1 | Caddy → MinIO media + path sizes + backfill | Use **govibe** buckets/hosts/ports; backfill before cutover; helps 350–400MB memory cap | Med–High | Done in repo (activates on deploy once old `govibe.com.bd` Caddy block is removed — see log) |
| D2 | Health watchdog | Copy as `govibe-web-watchdog.sh`; service `govibe-web`, port **3003** | Low–Med | Done (activates on next deploy) |
| D3 | Deploy script extras | Health wait / Caddy install — merge into GoVibe script; **keep** GoVibe ports & schedule | Low | Done |
| D4 | Drop Vercel leftovers / clarify VPS-only docs | Remove stale Vercel wording; optional drop `vercel.json` | Low | Done |
| D5 | Public `/status` page | **Skip by default** — shared VPS collector already knows GoVibe | — | Skip |
| D6 | bKash sandbox scripts | Only if GoVibe does formal bKash onboarding | — | Optional |

**Do not copy from Viable:** `viable-web.service`, `/var/www/viable`, ports 3000/3001, `viable.fashion` Caddy, 1.8GB memory file, Viable logos/fonts/navy-red, `VIABLE_*` env, `X-Viable-Key`, `viable_staff_session`, browser keys `viable-*`, footwear size chart, Purechill redirect, `postgres` package unless a specific script needs it.

---

## Suggested order (same spirit as Viable’s path)

1. **A1 + A2** — delivery money + Pathao reliability  
2. Hero video body-size fix  
3. **D2 + D4** — watchdog + cleanup  
4. **B1 + B2** — import / channels / discount  
5. **B3 + C5** — invoices + `/connect` (brand strings first)  
6. **B4** — size chart / special instructions (preserve bag modal)  
7. **B5** then **C4** — offers UX → ribbon / multi-popup  
8. **C1 → C2 → C6/C7** — speed, gallery, tracking, polish  
9. **D1** — Caddy media (scheduled)  
10. **A3 → C3** — live bKash, then pre-order (after decisions)

---

## Decisions (locked)

| Topic | Answer |
|-------|--------|
| Feature parity | **Exact same as Viable** behind the scenes |
| Design / brand / audience / category | Stay GoVibe (bags look & copy) |
| Pre-order | Same as Viable (any product toggleable; ৳500 advance; same migration defaults) |
| bKash / Pathao / offers / import / invoices / speed / Caddy patterns | Same behaviour as Viable, GoVibe credentials & hosts |
| Status page | Same pattern as Viable if useful; still use GoVibe service/port names |
| Questions mid-port | **Do not ask** — mirror Viable functionality |

---

## File guardrails (never wholesale overwrite)

- `src/lib/brand.ts`
- `src/lib/db/postgrest.ts` (GoVibe client / headers)
- `src/lib/catalog/nav.ts`, `size-chart.ts` (bags)
- `src/components/SizeChartModal.tsx`, `WebsiteNavigationEditor.tsx`
- `Header.tsx`, `Footer.tsx`, `ProductPage.tsx`, `ShopPage.tsx`
- `scripts/deploy-vps.sh`, `scripts/systemd/govibe-web-memory.conf`
- All `.env*`, public GoVibe brand assets
- GoVibe-only migrations (rebrand, navigation, related-auto, analytics fix)

---

## Progress log

| Date | Done | Notes |
|------|------|-------|
| 2026-12-10 | Plan written; parity locked (mirror Viable) | A1–A3, video upload limits, D2 watchdog done; Phase B import in progress |
| 2026-12-11 | Published to production | Commit `0a94006` on `main`; migrations applied on GoVibe DB; PostgREST restarted; deploy + Caddy media bypass live; media backfill done (33 product + 6 site masters); https://govibe.com.bd health 200 |
| 2026-12-10 | B1 + B2 + B3 + C5 | Add/import orders (form, sheet, CSV, picker, discount), channel column/filters/stat cards/CSV export, shop orders blocked from Pathao, Discord bulk digest, thermal + A4 + bulk invoice print, `/connect`. Pre-order bits stripped until C3. **Run `20261116120000_order_channel.sql` on GoVibe DB before deploy.** |
| 2026-12-10 | B4 + B5 | **B4:** Website → Size chart (one global image); product editor “Size chart: Global / Custom” + “Special instructions: Off / On” (tip shows under Buy now only when On); size guide drawer on PDP uses product chart → global chart → built-in **bag** table; About page shows global image or bag table. Old `SizeChartModal` folded into the drawer + editor. `size_chart_table` written as null like Viable (table editor not ported — unused). **B5:** calmer offer forms with info tips + date/time picker; priority field gone — newest saved live delivery offer wins (checkout + ribbon); “bag” wording kept. **Run `20261208120000_…` and `20261208140000_…` on GoVibe DB before deploy — product save fails without them.** |

| 2026-12-10 | C3 + C1 + C2 + C4 + C6 + C7 + B6 | **C3 pre-order:** product toggle (default on), sold-out sizes bookable with ৳500 bKash advance, no mixing with in-stock items, no stock deduction, shop “Pre-order” chip, staff “Pre-order” tag on orders list/detail, invoices show advance paid + balance due, Pathao collects the balance, manual/imported orders support pre-order lines. **C1:** black/white logo boot cover (GoVibe white logo), sections load on scroll, hero shows a still first and loads video on first tap or after 6s, shop shows 24 then “Show more”, lighter product data on home/shop/wishlist, tracking scripts load when idle, product photos recover when a smaller size is missing, checkout cities load lazily (GoVibe 15s timeout + error kept), GoVibe PNG promos converted to WebP, GoVibe `favicon.ico`, logo falls back to text “GoVibe”. Upload caps unchanged; compression targets match Viable. **C2:** Viable PDP (mobile gallery, `?color=` links, colour URL updates) + GoVibe size guide drawer, magnifier, special instructions, related-auto strip. **C4:** sliding ribbon inside GoVibe navigation-aware header; up to 10 popups shown in sequence (old single popup auto-migrates); key stays `govibe-marketing-popup`. **C6:** wishlist / search / payment-info events + rounded money. **C7:** bigger WhatsApp bubble, roomier footer links, no sideways scroll. **B6:** compact admin pages, top-centre admin toasts, smaller admin buttons. **Run `20261112120000_preorder.sql` on GoVibe DB before deploy — checkout, product save, and order import fail without it.** |

| 2026-12-10 | D1 + D3 + D4 | **D1:** media sizes / resize / storage proxy / `/api/media` route already matched Viable; added `scripts/backfill-media-variants.mjs` (default `govibe-product-images`, `--bucket=` or `MINIO_BUCKET_IMAGES`, refuses non-`govibe-*` buckets) and `scripts/caddy/govibe-web.caddy` (`govibe.com.bd`, `www` → apex, app `:3003`, `/api/media/govibe-{product-images,product-videos,site-media}/*` → shared MinIO `:9000`). Live DNS check: `govibe.com.bd` = Contabo (served here); `govibe.inventivelab.bd` + `s3.storage.inventivelab.bd` = old VPS, so not in the Caddy file; govibe buckets confirmed on the Contabo MinIO. No `/govibe-rest` in this snippet (Viable keeps `/viable-rest` in a separate S3 snippet too). **D3:** deploy installs the Caddy snippet, validates, reloads, and **restores the previous file if validation fails**; weekly cache-wipe cron removed (matches Viable); post-deploy media probe added. Pre-build `.next/cache` wipe, 03:25 nightly restart, 400M cap, `GOVIBE_DEPLOY_REEXEC` unchanged. **D4:** `vercel.json` removed, Vercel comments → VPS wording, README says VPS-only + live domain `govibe.com.bd`; invoice QR fallback + popup own-host list now include `govibe.com.bd`. |

**D1 server cutover (one time):** (1) on the VPS run the backfill for `govibe-product-images` and `govibe-site-media`; (2) find the current GoVibe site block (`grep -rn govibe /etc/caddy/`) — if it is not already `/etc/caddy/conf.d/govibe-web.caddy`, delete that old block (do **not** reload Caddy yet — the running config stays live); (3) run `sudo bash scripts/deploy-vps.sh` and confirm no “Caddyfile validation failed” warning and `media_probe_via_caddy` is not `000`.

When an item ships, mark its Status **Done** and add a row here.

### Migrations (applied on GoVibe DB 2026-12-11)

1. `migrations/20261112120000_preorder.sql` — done  
2. `migrations/20261116120000_order_channel.sql` — done  
3. `migrations/20261208120000_product_size_chart_and_special_instructions.sql` — done  
4. `migrations/20261208140000_product_size_chart_table.sql` — done  
5. `migrations/20261211001000_revoke_viable_app_from_govibe_rpcs.sql` — done
