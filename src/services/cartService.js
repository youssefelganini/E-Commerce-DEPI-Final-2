const CART_STORAGE_KEY = "urbanova-cart-v1";

const VALID_COUPONS = {
  NOVA24: { code: "NOVA24", discountPercent: 10, label: "COUPON: NOVA24 (10% OFF)" },
  URBAN15: { code: "URBAN15", discountPercent: 15, label: "COUPON: URBAN15 (15% OFF)" },
};

export function readCart() {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Unable to persist URBANOVA cart", error);
  }
}

export function createCartItem(product, { size, color, quantity = 1 } = {}) {
  const selectedSize = size ?? product.sizes?.find((entry) => entry.available)?.name ?? product.size ?? "OS";
  const selectedColor = color ?? product.colors?.[0]?.name ?? product.color ?? "";
  const lineKey = `${product.id}::${selectedSize}::${selectedColor}`;
  return {
    id: lineKey,
    lineKey,
    productId: product.id,
    collectionTag: product.collectionTag || product.edition || product.categoryLabel || "URBANOVA COLLECTION",
    title: product.name || product.title,
    size: selectedSize,
    color: selectedColor,
    materialBadge: product.spec || product.material || "",
    imageBadge: product.badge || product.tag || "",
    imageBadgeColor: product.badgeStyle || "",
    price: Number(product.price) || 0,
    originalPrice: Number(product.oldPrice) > Number(product.price) ? Number(product.oldPrice) : null,
    quantity: Math.max(1, Number(quantity) || 1),
    image: product.image || product.img || product.gallery?.[0]?.image || "",
  };
}

export function addCartItem(product, options = {}) {
  const newItem = createCartItem(product, options);
  const items = readCart();
  const existing = items.find((item) => item.id === newItem.id);
  const nextItems = existing
    ? items.map((item) => item.id === newItem.id ? { ...item, quantity: item.quantity + newItem.quantity } : item)
    : [...items, newItem];
  saveCart(nextItems);
  return nextItems;
}

export const getCartData = async () => ({
  vaultRef: "#URB-8492",
  taxRate: 0.08,
  defaultCoupon: null,
  items: readCart(),
  recommendations: [],
});

export const validatePromoCode = async (code) => {
  const normalized = String(code || "").trim().toUpperCase();
  if (VALID_COUPONS[normalized]) return { valid: true, coupon: VALID_COUPONS[normalized] };
  return { valid: false, message: "Invalid or expired access code." };
};
