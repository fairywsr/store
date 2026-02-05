import { X, Plus, Minus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  removeFromCart,
  updateCartQuantity,
} from "../../store/slices/cartSlice";
import { toggleCart, toggleSidebar } from "../../store/slices/popupSlice";

const CartSidebar = () => {
  const dispatch = useDispatch();
  const { isCartOpen } = useSelector((state) => state.popup);
  const { cart } = useSelector((state) => state.cart);

  // functions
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

  if (!isCartOpen) return null;
  return (
    <>
      {/* OVERLAY */}
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => dispatch(toggleCart())}
        />

        {/* CART SIDEBAR */}
        <aside className="relative z-50 h-full w-full max-w-md bg-background/80 backdrop-blur-xl border-l border-border shadow-2xl animate-slide-in-right flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">
              Shopping Cart
            </h2>
            <button
              onClick={() => dispatch(toggleCart())}
              className="p-2 rounded-full hover:bg-secondary transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {cart && cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <p className="text-muted-foreground mb-4">Your cart is empty</p>
                <Link
                  to="/products"
                  onClick={() => dispatch(toggleCart())}
                  className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition"
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="rounded-xl border border-border bg-secondary p-4 hover:shadow-md transition"
                  >
                    <div className="flex gap-4">
                      <img
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />

                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-primary font-semibold">
                          ${item.product.price}
                        </p>

                        {/* Quantity */}
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            disabled={item.quantity === 1}
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="w-8 h-8 rounded-md border border-border flex items-center justify-center hover:bg-secondary"
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          <span className="w-8 text-center font-medium">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            className="w-8 h-8 rounded-md border border-border flex items-center justify-center hover:bg-secondary"
                          >
                            <Plus className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() =>
                              dispatch(removeFromCart(item.product.id))
                            }
                            className="ml-auto text-destructive hover:opacity-80"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {cart && cart.length > 0 && (
            <div className="border-t border-border p-6 space-y-4">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>

              <Link
                to="/cart"
                onClick={() => dispatch(toggleCart())}
                className="block w-full text-center py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition"
              >
                View Cart & Checkout
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
};

export default CartSidebar;
