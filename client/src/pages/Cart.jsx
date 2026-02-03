import { Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { removeFromCart, updateCartQuantity } from "../store/slices/cartSlice";

const Cart = () => {
  const dispatch = useDispatch();
  const { cart } = useSelector((state) => state.cart);
  const { authUser } = useSelector((state) => state.auth);

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      dispatch(removeFromCart(id));
    } else {
      dispatch(updateCartQuantity({ id, quantity }));
    }
  };

  let total = 0;
  if (cart) {
    total = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
  }

  let cartItemsCount = 0;
  if (cart) {
    cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass-panel max-w-md">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Your Cart is Empty.
          </h1>
          <p className="text-muted-foreground mb-8">
            Looks like You have not added any items to Your cart yet.
          </p>
          <Link
            to={"/products"}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg text-primary-foreground gradient-primary hover:glow-on-hover animate-smooth font-semibold"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Shopping Cart
            </h1>
            <p className="text-muted-foreground">
              {cartItemsCount} item {cartItemsCount !== 1 ? "s" : ""} in your
              cart
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-t-4">
              {cart.map((item) => {
                return (
                  <div className="glass-card p-6">
                    <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">
                      <Link
                        to={`/product/${item.product.id}`}
                        className="flex-shrink-0"
                      >
                        <img
                          src={item.product.images[0].url}
                          alt={item.product.name}
                          className="w-24 h-24 object-cover rounded-lg hover:scale-105 transition-transform"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.product.id}`}
                          className="block hover:text-primary transitions-colors"
                        >
                          <h3 className="text-lg font-semibold text-foreground mb-1">
                            {item.product.name}
                          </h3>
                        </Link>

                        <p className="text-muted-foreground text-sm mb-2">
                          Category: {item.product.category}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className="text-xl font-bold text-primary">
                            ${item.product.price}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <button
                            disabled={item.quantity === 1}
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.product.quantity - 1,
                              )
                            }
                            className="p-2 glass-card hover:glow-on-hover animate-smooth"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-semibold text-lg">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.product.quantity + 1,
                              )
                            }
                            className="p-2 glass-card hover:glow-on-hover animate-smooth"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          onClick={() =>
                            dispatch(removeFromCart(item.product.id))
                          }
                          className="p-2 glass-card hover:glow-on-hover animate-smooth text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
