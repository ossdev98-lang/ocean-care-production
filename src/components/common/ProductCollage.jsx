const collageProducts = [
  {
    name: 'Nebulizer - Piston Compressor',
    image: '/assets/products/catalogue/product-nebulizer-piston-compressor.webp',
    className: 'col-span-2',
  },
  {
    name: 'Oxygen Mask Kit',
    image: '/assets/products/catalogue/product-oxygen-mask-kit.webp',
    className: '',
  },
  {
    name: 'OC Grips Latex Gloves',
    image: '/assets/products/catalogue/product-powder-latex-medical-gloves.webp',
    className: '',
  },
];

export default function ProductCollage({ className = '' }) {
  return (
    <div className={`relative mx-auto w-full max-w-xl ${className}`}>
      <div aria-hidden="true" className="absolute inset-8 rounded-full bg-cyan-primary/15 blur-3xl" />
      <div className="relative grid h-[390px] grid-cols-2 grid-rows-[1.1fr_0.9fr] gap-3 sm:h-[440px] sm:gap-4">
        {collageProducts.map((product) => (
          <figure
            key={product.name}
            className={`${product.className} relative overflow-hidden rounded-2xl border border-white/80 bg-white shadow-soft sm:rounded-3xl`}
          >
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full bg-[#f7fbfd] object-contain p-3 sm:p-5"
              loading="lazy"
            />
            <figcaption className="absolute bottom-2 left-2 rounded-lg border border-white/80 bg-white/90 px-2.5 py-1.5 text-[10px] font-semibold text-navy-deep shadow-sm backdrop-blur sm:bottom-3 sm:left-3 sm:px-3 sm:text-xs">
              {product.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
