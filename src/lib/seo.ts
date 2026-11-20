// SEO uchun umumiy qiymatlar va structured data yordamchilari
/** Saytning ommaviy manzili (canonical va og:url uchun) */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://devready.uz").replace(/\/$/, "");
export const SITE_NAME = "DevReady";
export const DEFAULT_TITLE = "DevReady — texnik suhbatga AI'siz tayyorlaning";
export const DEFAULT_DESCRIPTION =
  "Texnik suhbatda beriladigan tasklarni AI'siz, taymer bilan yeching va kodingizni o'z so'zingiz bilan tushuntiring. Testlar, AI va mentor ikkala ko'nikmani baholaydi — intervyuda yiqilmaysiz.";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

export type JsonLd = Record<string, unknown>;

/** Breadcrumb structured data (Google natijada yo'lni ko'rsatadi) */
export function breadcrumbs(items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}
