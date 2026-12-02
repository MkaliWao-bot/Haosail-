import { STORE_CONFIG } from '../config/storeConfig';
import { STOREFRONT_FAQS } from '../data/faqData';
import { CATEGORIES_CONFIG } from '../data/machineryData';
import { Category, Product } from '../types/machinery';

const DEFAULT_TITLE = 'HaoSail Kenya — Industrial Machinery & Power Tools';
const DEFAULT_DESCRIPTION =
  'Commercial woodworking machinery, 2-post car lifts, generators, and welders in Kenya. View KES prices, KRA eTIMS quotes, and 47-county dispatch.';
const DEFAULT_IMAGE_PATH = '/assets/aistudio/Diagnostic_system_inspecting_veh_poster_1080p.jpg';

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLdScript(id: string, payload: Record<string, unknown> | null) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script =
    existing instanceof HTMLScriptElement
      ? existing
      : document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(payload);
  if (!existing) {
    document.head.appendChild(script);
  }
}

function resolveAbsoluteUrl(maybeRelative: string): string {
  if (typeof window === 'undefined') return maybeRelative;
  try {
    return new URL(maybeRelative, window.location.origin).toString();
  } catch {
    return `${window.location.origin}${DEFAULT_IMAGE_PATH}`;
  }
}

export function syncRuntimeSeoAndSchema(params: {
  selectedProduct: Product | null;
  activeCategory: Category;
  currentView: 'catalog' | 'checkout' | 'thank-you' | 'return-policy';
  liveProducts: Product[];
}) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const { selectedProduct, activeCategory, currentView, liveProducts } = params;
  const basePath = `${window.location.origin}${window.location.pathname}`;
  const canonicalUrl = selectedProduct
    ? `${basePath}?machine=${encodeURIComponent(selectedProduct.id)}`
    : basePath;

  let pageTitle = DEFAULT_TITLE;
  let pageDescription = DEFAULT_DESCRIPTION;
  let ogType = 'website';
  let ogImage = resolveAbsoluteUrl(DEFAULT_IMAGE_PATH);

  if (currentView === 'return-policy') {
    pageTitle = `Return & Refund Policy — ${STORE_CONFIG.brandName}`;
    pageDescription =
      '7-day return window, 48-hour transit damage reporting, Nairobi Industrial Area yard inspection, and 3-5 day M-Pesa/RTGS refunds with KRA eTIMS credit notes.';
  } else if (currentView === 'thank-you') {
    pageTitle = `Order Confirmed — Thank You | ${STORE_CONFIG.brandName}`;
    pageDescription =
      'Thank you for ordering from HaoSail Industrial Kenya. Your KRA eTIMS proforma, dispatch hub allocation, and freight tracking are confirmed.';
  } else if (currentView === 'checkout') {
    pageTitle = `Commercial Checkout — ${STORE_CONFIG.brandName}`;
    pageDescription =
      'Complete Kenya industrial machinery procurement with KRA eTIMS invoicing, M-Pesa Paybill deposit, and 47-county freight scheduling.';
  } else if (selectedProduct) {
    const kesFormatted = `KSh ${selectedProduct.price.toLocaleString('en-KE')}`;
    const rawTitle = `${selectedProduct.name} (${kesFormatted}) — HaoSail Kenya`;
    pageTitle = rawTitle.length <= 68 ? rawTitle : `${selectedProduct.sku} ${kesFormatted} — HaoSail Kenya`;
    pageDescription = `${selectedProduct.name} (${selectedProduct.sku}) · ${kesFormatted}. ${selectedProduct.specs.motor}, ${selectedProduct.specs.voltage}. ${selectedProduct.specs.warrantyYears}-year warranty & Kenya freight delivery.`.slice(
      0,
      160
    );
    ogType = 'product';
    if (selectedProduct.image) {
      ogImage = resolveAbsoluteUrl(selectedProduct.image);
    }
  } else if (activeCategory !== 'all') {
    const catMeta = CATEGORIES_CONFIG.find((c) => c.id === activeCategory);
    if (catMeta) {
      pageTitle = `${catMeta.label} Kenya — HaoSail Machinery`;
      pageDescription = `${catMeta.description}. Live KES pricing, KRA eTIMS proforma quotes & county freight across Kenya.`.slice(
        0,
        160
      );
    }
  }

  document.title = pageTitle;
  upsertCanonicalLink(canonicalUrl);
  upsertMetaTag('meta[name="description"]', 'name', 'description', pageDescription);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDescription);
  upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDescription);
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

  // Build live Product JSON-LD when a machine is open
  if (selectedProduct) {
    upsertJsonLdScript('haosail-product-schema', {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: selectedProduct.name,
      sku: selectedProduct.sku,
      mpn: selectedProduct.sku,
      category: selectedProduct.categoryLabel,
      description: selectedProduct.description,
      image: [resolveAbsoluteUrl(selectedProduct.image)],
      brand: {
        '@type': 'Brand',
        name: 'HaoSail',
      },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'KES',
        price: selectedProduct.price,
        availability: selectedProduct.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: STORE_CONFIG.brandName,
        },
      },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Motor', value: selectedProduct.specs.motor },
        { '@type': 'PropertyValue', name: 'Voltage / Phase', value: selectedProduct.specs.voltage },
        { '@type': 'PropertyValue', name: 'Capacity', value: selectedProduct.specs.capacity },
        {
          '@type': 'PropertyValue',
          name: 'Factory Warranty',
          value: `${selectedProduct.specs.warrantyYears} Years`,
        },
      ],
    });
  } else {
    upsertJsonLdScript('haosail-product-schema', null);
  }

  // Keep live catalog ItemList & FAQPage schemas fresh on root/catalog view
  const topCatalog = liveProducts.slice(0, 24);
  upsertJsonLdScript('haosail-catalog-schema', {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'HaoSail Industrial Machinery Catalog Kenya',
    numberOfItems: liveProducts.length,
    itemListElement: topCatalog.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${basePath}?machine=${encodeURIComponent(p.id)}`,
      item: {
        '@type': 'Product',
        name: p.name,
        sku: p.sku,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'KES',
          price: p.price,
          availability: p.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    })),
  });

  upsertJsonLdScript('haosail-faq-schema', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: STOREFRONT_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  });

  upsertJsonLdScript('haosail-return-policy-schema', {
    '@context': 'https://schema.org',
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'KE',
    returnPolicyCountry: 'KE',
    merchantReturnLink: `${window.location.origin}/return-policy`,
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 7,
    returnMethod: [
      'https://schema.org/ReturnAtKiosk',
      'https://schema.org/ReturnByMail',
    ],
    returnFees: 'https://schema.org/ReturnShippingFees',
    refundType: 'https://schema.org/FullRefund',
  });
}
