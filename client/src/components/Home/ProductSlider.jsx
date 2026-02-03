import { useRef } from "react";
import { ChevronLeft, ChevronRight, Star, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { addToCart } from "../../store/slices/cartSlice";
import { useDispatch } from "react-redux";

const ProductSlider = ({ title, products }) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 230;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const dispatch = useDispatch();

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log(product);
    dispatch(addToCart({ product, quantity: 1 }));
  };
  return (
    <section className="py-16">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-foreground">{title}</h2>

        <div className="flex gap-2">
          <button
            onClick={() => scroll("left")}
            className="p-2 glass-card hover:glow-on-hover"
          >
            <ChevronLeft className="w-6 h-6 text-primary" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="p-2 glass-card hover:glow-on-hover"
          >
            <ChevronRight className="w-6 h-6 text-primary" />
          </button>
        </div>
      </div>

      {/* SLIDER */}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto scrollbar-hide pb-4"
      >
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="group flex-shrink-0 w-80 glass-card p-4 hover:glow-on-hover transition"
          >
            {/* IMAGE */}
            <div className="relative overflow-hidden rounded-xl mb-4">
              <img
                src={product.images?.[0]?.url || "/placeholder.png"}
                alt={product.name}
                className="w-full h-48 object-cover group-hover:scale-110 transition duration-300"
              />
              {/* BADGES */}
              <div className="absolute top-3 left-3 flex flex-col gap-2">
                {Date.now() - new Date(product.created_at) <
                  30 * 24 * 60 * 60 * 1000 && (
                  <span className="px-2 py-1 bg-primary text-black text-xs font-semibold rounded">
                    NEW
                  </span>
                )}
                {product.ratings >= 4.5 && (
                  <span className="px-2 py-1 bg-gradient-to-r from-yellow-400 to-rose-500 text-xs font-semibold rounded text-white">
                    TOP RATED
                  </span>
                )}
              </div>
              {/* ADD TO CART */}
              <button
                onClick={(e) => handleAddToCart(product, e)}
                className="absoulute bottom-3 right-3 p-2 mt-3 glass-card hover:glow-on-hover animate-smooth opicity-0 group-hover:opacity-100 transition-opacity"
                disabled={product.stock === 0}
              >
                <ShoppingCart className="w-5 h-5 text-primary" />{" "}
              </button>{" "}
            </div>

            {/* INFO */}
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-semibold group-hover:text-primary transition">
                  {product.name}
                </h3>
                <span className="text-xl font-bold text-primary">
                  ${product.price}
                </span>
              </div>

              {/* RATINGS */}
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.ratings)
                        ? "text-yellow-400 fill-current"
                        : "text-gray-300"
                    }`}
                  />
                ))}
                <span className="text-xs text-muted-foreground">
                  ({product.ratings})
                </span>
              </div>

              {/* STOCK */}
              <span
                className={`text-xs px-2 py-1 rounded inline-block
              ${
                product.stock > 5
                  ? "bg-green-500/20 text-green-400"
                  : product.stock > 0
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "bg-red-500/20 text-red-400"
              }`}
              >
                {product.stock > 5
                  ? "In Stock"
                  : product.stock > 0
                    ? "Limited Stock"
                    : "Out of Stock"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ProductSlider;
