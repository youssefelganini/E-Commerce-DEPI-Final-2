import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { products, getProductsByType } from "../../data/products";
import { addCartItem } from "../../services/cartService";
import { addToFavHandle } from "../../services/Functionalities";
import { formatPrice } from "../Shopcart/functions";

const colorHex = (color) => {
  const name = `${color?.name || ""} ${color?.description || ""}`.toLowerCase();
  if (name.includes("black") || name.includes("onyx")) return "#171717";
  if (name.includes("white") || name.includes("bone")) return "#e8e2d8";
  if (
    name.includes("grey") ||
    name.includes("gray") ||
    name.includes("stone") ||
    name.includes("ash")
  )
    return "#888888";
  if (
    name.includes("green") ||
    name.includes("olive") ||
    name.includes("forest")
  )
    return "#596044";
  if (name.includes("sand") || name.includes("beige")) return "#c4b49b";
  if (name.includes("brown") || name.includes("earth")) return "#70533d";
  if (name.includes("volt")) return "#a6ce39";
  return "#64748b";
};

const getProductGroup = (product) => {
  if (product.type === "shoes") return "shoes";
  if (product.type === "accessories") return "bags";
  return "clothing";
};

const availableSizes = (product) =>
  (product.sizes || [])
    .filter((size) => size.available)
    .map((size) => size.name);

function SectionLabel({ children, right }) {
  return (
    <div className="mb-3 flex items-center justify-between text-[10px] font-extrabold tracking-[0.08em] text-slate-700">
      <span>{children}</span>
      {right && (
        <span className="font-bold tracking-normal text-blue-500">{right}</span>
      )}
    </div>
  );
}

function FilterSidebar({ filters, setFilters, options }) {
  const sections = [
    {
      id: "gender",
      name: "COLLECTION",
      options: [
        { value: "any", label: "All Collections" },
        { value: "men", label: "Men's Collection" },
        { value: "women", label: "Women's Collection" },
      ],
    },
    {
      id: "group",
      name: "PRODUCT TYPE",
      options: [
        { value: "any", label: "All Types" },
        { value: "bags", label: "Bags" },
        { value: "shoes", label: "Shoes" },
        { value: "clothing", label: "Clothing" },
      ],
    },
    {
      id: "size",
      name: "SIZES",
      options: [
        { value: "any", label: "Any Size" },
        ...options.sizes.map((v) => ({ value: v, label: v })),
      ],
    },
    {
      id: "color",
      name: "COLORS",
      options: [
        { value: "any", label: "Any Color" },
        ...options.colors.map((v) => ({ value: v, label: v })),
      ],
    },
    {
      id: "price",
      name: "PRICE",
      options: [
        { value: "any", label: "Any Price" },
        { value: "0-100", label: "$0 – $100" },
        { value: "100-200", label: "$100 – $200" },
        { value: "200-350", label: "$200 – $350" },
        { value: "350+", label: "$350+" },
      ],
    },
    {
      id: "availability",
      name: "AVAILABILITY / SALE",
      options: [
        { value: "any", label: "All Products" },
        { value: "available", label: "In Stock" },
        { value: "sale", label: "On Sale" },
      ],
    },
  ];

  return (
    <aside
      className="h-fit w-full min-w-0 rounded-xl border border-slate-200 bg-white p-4"
      aria-label="Collection filters"
    >
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h2 className="text-[11px] font-extrabold tracking-wide text-slate-800">
          ☷ FILTERS
        </h2>
        <button
          type="button"
          onClick={() =>
            setFilters({
              gender: "any",
              group: "any",
              size: "any",
              color: "any",
              price: "any",
              availability: "any",
            })
          }
          className="text-[9px] font-bold tracking-wide text-slate-400 transition-colors hover:text-slate-600"
        >
          RESET
        </button>
      </div>
      {sections.map((section) => (
        <div
          key={section.id}
          className="border-b border-slate-200 py-4 last:border-0"
        >
          <SectionLabel>{section.name}</SectionLabel>
          <div className="space-y-2.5">
            {section.options.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-2 text-[10px] transition-colors ${
                  filters[section.id] === option.value
                    ? "font-bold text-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <input
                  type="radio"
                  name={section.id}
                  value={option.value}
                  checked={filters[section.id] === option.value}
                  onChange={() =>
                    setFilters((old) => ({
                      ...old,
                      [section.id]: option.value,
                    }))
                  }
                  className="mt-[1px] h-3 w-3 shrink-0 cursor-pointer accent-blue-500"
                />
                <span className="flex-1 break-words leading-tight">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

function ProductCard({ product, onQuickView, onAdd }) {
  const colors = product.colors || [];
  const oldPrice =
    Number(product.oldPrice) > Number(product.price)
      ? Number(product.oldPrice)
      : null;
  const imgSrc =
    product.image || product.img || product.gallery?.[0]?.image || "";

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-lg">
      <div
        className="relative cursor-pointer"
        onClick={() => onQuickView(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => event.key === "Enter" && onQuickView(product)}
      >
        {imgSrc && (
          <img
            src={imgSrc}
            alt={product.name}
            className="max-h-100 w-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
          />
        )}
        {oldPrice && (
          <span className="absolute left-2 top-2 rounded bg-blue-600 px-2 py-1 text-[9px] font-bold text-white">
            SALE {Math.round((1 - product.price / oldPrice) * 100)}%
          </span>
        )}
        <span className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-[17px] leading-none text-slate-500">
          <svg
            onClick={(event) => {
              event.stopPropagation();
              addToFavHandle(product);
            }}
            className="w-full overflow-visible fill-black p-1.5 transition-all hover:scale-105 hover:fill-red-600 active:scale-125"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
          >
            <path d="M241 87.1l15 20.7 15-20.7C296 52.5 336.2 32 378.9 32 452.4 32 512 91.6 512 165.1l0 2.6c0 112.2-139.9 242.5-212.9 298.2-12.4 9.4-27.6 14.1-43.1 14.1s-30.8-4.6-43.1-14.1C139.9 410.2 0 279.9 0 167.7l0-2.6C0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1z" />
          </svg>
        </span>
      </div>
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold tracking-wide text-slate-400">
            {product.categoryLabel || product.category}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {colors.map((color) => (
              <i
                key={color.id || color.name}
                title={color.name}
                className="h-2 w-2 rounded-full border border-black/10"
                style={{ backgroundColor: colorHex(color) }}
              />
            ))}
          </span>
        </div>
        <h3
          className="mt-1 min-h-[28px] cursor-pointer text-[10px] font-extrabold leading-[1.25] text-slate-800"
          onClick={() => onQuickView(product)}
        >
          {product.name}
        </h3>
        <div className="mb-2 mt-1 flex items-baseline justify-between gap-2 border-t border-slate-100 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[18px] font-extrabold tracking-tight">
              {formatPrice(product.price)}
            </span>
            {oldPrice && (
              <span className="text-[10px] text-slate-400 line-through">
                {formatPrice(oldPrice)}
              </span>
            )}
          </div>
          <span className="text-right text-[8px] font-bold tracking-wide text-slate-400">
            {product.spec || product.edition}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="btn btn-xs max-h-10 w-full hover:bg-white hover:text-black sm:btn-sm md:btn-md lg:btn-lg xl:btn-xl"
        >
          Quick View
        </button>
        <button
          type="button"
          onClick={() => onAdd(product)}
          className="mt-2 w-full rounded-lg border border-slate-900 px-3 py-2 text-[9px] font-extrabold uppercase tracking-wide text-slate-900 transition-colors hover:bg-slate-900 hover:text-white"
        >
          Add To Cart
        </button>
      </div>
    </article>
  );
}

function QuickView({ product, onClose, onAdd }) {
  const gallery = product.gallery?.length
    ? product.gallery
    : [{ image: product.image || product.img, label: "PRODUCT VIEW" }];
  const sizes = availableSizes(product);
  const colors = product.colors || [];
  const [imageIndex, setImageIndex] = useState(0);
  const [size, setSize] = useState(sizes[0] || "OS");
  const [color, setColor] = useState(colors[0]?.name || "");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const oldPrice =
    Number(product.oldPrice) > Number(product.price)
      ? Number(product.oldPrice)
      : null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${product.name} quick view`}
        className="relative my-auto grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-2"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl shadow-md hover:bg-slate-100"
        >
          ×
        </button>
        <div className="bg-slate-50 p-4 sm:p-6">
          <div className="relative">
            {gallery[imageIndex]?.image && (
              <img
                src={gallery[imageIndex]?.image}
                alt={`${product.name} ${gallery[imageIndex]?.label || ""}`}
                className="max-h-[65vh] min-h-[300px] w-full rounded-xl object-contain"
              />
            )}
            <button
              type="button"
              disabled={imageIndex === 0}
              onClick={() => setImageIndex((index) => index - 1)}
              className="absolute left-2 top-1/2 rounded-full bg-white/90 px-3 py-2 shadow disabled:opacity-30"
            >
              ‹
            </button>
            <button
              type="button"
              disabled={imageIndex === gallery.length - 1}
              onClick={() => setImageIndex((index) => index + 1)}
              className="absolute right-2 top-1/2 rounded-full bg-white/90 px-3 py-2 shadow disabled:opacity-30"
            >
              ›
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {gallery.map((photo, index) => (
              <button
                type="button"
                key={photo.id || index}
                onClick={() => setImageIndex(index)}
                className={`h-16 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${
                  index === imageIndex
                    ? "border-blue-600"
                    : "border-transparent"
                }`}
              >
                {photo.image && (
                  <img
                    src={photo.image}
                    alt={photo.label || "Product thumbnail"}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="p-5 sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
            {product.categoryLabel || product.category}
          </p>
          <h2 className="mt-2 text-xl font-black leading-tight text-slate-900 sm:text-2xl">
            {product.name}
          </h2>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-black">
              {formatPrice(product.price)}
            </span>
            {oldPrice && (
              <>
                <span className="text-sm text-slate-400 line-through">
                  {formatPrice(oldPrice)}
                </span>
                <span className="rounded bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">
                  -{Math.round((1 - product.price / oldPrice) * 100)}%
                </span>
              </>
            )}
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            {product.description || product.text || ""}
          </p>
          <div className="mt-5">
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest">
              Color: {color}
            </p>
            <div className="flex flex-wrap gap-2">
              {colors.map((option) => (
                <button
                  type="button"
                  key={option.id || option.name}
                  title={option.name}
                  onClick={() => setColor(option.name)}
                  className={`h-8 w-8 rounded-full border-2 ${
                    color === option.name
                      ? "border-blue-600 ring-2 ring-blue-100"
                      : "border-slate-200"
                  }`}
                  style={{ backgroundColor: colorHex(option) }}
                />
              ))}
            </div>
          </div>
          <div className="mt-5">
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest">
              Size: {size}
            </p>
            <div className="flex flex-wrap gap-2">
              {(product.sizes || []).map((option) => (
                <button
                  type="button"
                  key={option.name}
                  disabled={!option.available}
                  onClick={() => setSize(option.name)}
                  className={`min-w-10 rounded-lg border px-3 py-2 text-xs font-bold ${
                    size === option.name
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200"
                  } disabled:cursor-not-allowed disabled:opacity-30 disabled:line-through`}
                >
                  {option.name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <span className="text-[10px] font-extrabold uppercase tracking-widest">
              Quantity
            </span>
            <div className="flex items-center rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2"
              >
                −
              </button>
              <span className="min-w-8 text-center text-sm font-bold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="px-3 py-2"
              >
                +
              </button>
            </div>
          </div>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-emerald-600">
            {product.stock || "Availability subject to stock"}
          </p>
          <button
            type="button"
            onClick={() => onAdd(product, { size, color, quantity })}
            className="mt-5 w-full rounded-xl bg-slate-900 px-5 py-4 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-blue-600"
          >
            Add To Cart · {formatPrice(product.price * quantity)}
          </button>
          <p className="mt-3 text-center text-[9px] text-slate-400">
            {product.spec || product.edition || "URBANOVA"}
          </p>
        </div>
      </section>
    </div>
  );
}

const initialFilters = {
  gender: "any",
  group: "any",
  size: "any",
  color: "any",
  price: "any",
  availability: "any",
};

export default function AllCollectionsPage() {
  const location = useLocation();
  const [filters, setFilters] = useState(initialFilters);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [notice, setNotice] = useState("");

  const baseProducts = useMemo(() => {
    switch (location.pathname.toLowerCase()) {
      case "/men":
        return getProductsByType("men");
      case "/women":
        return getProductsByType("women");
      case "/new-arrivals":
        return products.filter((product) => product.isNew);
      case "/sale":
        return products.filter(
          (product) =>
            product.isSale && Number(product.oldPrice) > Number(product.price),
        );
      case "/accs":
      case "/accessories":
      case "/bags":
        return getProductsByType("accessories");
      case "/footwear":
      case "/shoes":
      case "/boots":
      case "/lug-boots":
        return getProductsByType("shoes");
      default:
        return products;
    }
  }, [location.pathname]);


useEffect(() => {
  setFilters(
    location.pathname.toLowerCase() === "/sale"
      ? { ...initialFilters, availability: "sale" }
      : initialFilters,
  );
  setQuickViewProduct(null);
}, [location.pathname]);

  const filteredProducts = useMemo(
    () =>
      baseProducts.filter((product) => {
        if (filters.gender !== "any" && product.type !== filters.gender)
          return false;
        if (
          filters.group !== "any" &&
          getProductGroup(product) !== filters.group
        )
          return false;
        if (
          filters.size !== "any" &&
          !availableSizes(product).includes(filters.size)
        )
          return false;
        if (
          filters.color !== "any" &&
          !(product.colors || []).some((color) => color.name === filters.color)
        ) {
          return false;
        }
        if (filters.price !== "any") {
          const price = Number(product.price);
          if (filters.price === "0-100" && !(price < 100)) return false;
          if (filters.price === "100-200" && !(price >= 100 && price < 200))
            return false;
          if (filters.price === "200-350" && !(price >= 200 && price <= 350))
            return false;
          if (filters.price === "350+" && !(price > 350)) return false;
        }
        if (
          filters.availability === "sale" &&
          !(product.isSale && Number(product.oldPrice) > Number(product.price))
        ) {
          return false;
        }
        if (
          filters.availability === "available" &&
          /out of stock|sold out/i.test(String(product.stock || ""))
        ) {
          return false;
        }
        return true;
      }),
    [baseProducts, filters],
  );

  const filterOptions = useMemo(
    () => ({
      sizes: [...new Set(baseProducts.flatMap(availableSizes))].sort(),
      colors: [
        ...new Set(
          baseProducts.flatMap((product) =>
            (product.colors || []).map((color) => color.name),
          ),
        ),
      ].sort(),
    }),
    [baseProducts],
  );

  const pageTitles = {
    "/collections": "ALL COLLECTIONS",
    "/new-arrivals": "NEW ARRIVALS",
    "/men": "MEN'S COLLECTION",
    "/women": "WOMEN'S COLLECTION",
    "/sale": "SALE",
    "/accs": "ACCESSORIES",
    "/accessories": "ACCESSORIES",
    "/bags": "ACCESSORIES",
    "/footwear": "FOOTWEAR",
    "/shoes": "FOOTWEAR",
    "/boots": "FOOTWEAR",
    "/lug-boots": "FOOTWEAR",
  };

  const pageTitle =
    pageTitles[location.pathname.toLowerCase()] || "ALL COLLECTIONS";

  const addProduct = (product, options = {}) => {
    const added = Number(options.quantity) || 1;
    addCartItem(product, options);
    window.dispatchEvent(
      new CustomEvent("cart-count-updated", { detail: { added } }),
    );
    setNotice(`${product.name} added to your bag`);
    window.setTimeout(() => setNotice(""), 2600);
    setQuickViewProduct(null);
  };

  return (
    <main className="min-h-screen bg-white font-sans text-slate-900">
      <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-10 md:px-12 md:pt-16">
        <header className="mb-4">
          <div className="text-[9px] font-bold tracking-[0.1em] text-slate-400">
            HOME / {pageTitle}
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <h1 className="text-[29px] font-extrabold leading-none tracking-[-0.045em] text-slate-900">
              {pageTitle}
            </h1>
            <span className="text-[10px] text-slate-400">
              ({filteredProducts.length})
            </span>
          </div>
        </header>
        <div className="mb-3 flex min-h-[39px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2 text-[9px] font-bold tracking-wide">
            <span className="text-slate-400">ACTIVE FILTERS:</span>
            {Object.entries(filters)
              .filter(([, value]) => value !== "any")
              .map(([key, value]) => (
                <span
                  key={key}
                  className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-blue-500"
                >
                  {key}: {value}
                  <button
                    type="button"
                    aria-label={`Remove ${key} filter`}
                    onClick={() =>
                      setFilters((old) => ({ ...old, [key]: "any" }))
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            <button
              type="button"
              className="transition-all hover:text-blue-900"
              onClick={() => setFilters(initialFilters)}
            >
              CLEAR ALL
            </button>
          </div>
          <span className="text-[9px] font-bold tracking-wide text-slate-400">
            URBANOVA PRODUCT ARCHIVE
          </span>
        </div>
        <div className="grid grid-cols-[216px_minmax(0,1fr)] items-start gap-8 max-md:grid-cols-1">
          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            options={filterOptions}
          />
          <section aria-label="Collection products" className="min-w-0">
            <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                  onAdd={(item) => addProduct(item)}
                />
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-16 text-center">
                <h3 className="text-lg font-bold text-slate-800">
                  No Products Found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try changing your filters.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(initialFilters)}
                  className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  CLEAR FILTERS
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[110] rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          ✓ {notice}{" "}
          <Link to="/cart" className="ml-2 underline">
            View bag
          </Link>
        </div>
      )}
      {quickViewProduct && (
        <QuickView
          key={quickViewProduct.id}
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAdd={addProduct}
        />
      )}
    </main>
  );
}
