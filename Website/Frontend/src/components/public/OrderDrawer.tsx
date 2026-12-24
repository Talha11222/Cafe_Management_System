import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../context/CartContext";

export default function OrderDrawer() {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    closeCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const handleCheckout = () => {
    closeCart();
    navigate("/checkout");
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Slide-over Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your Coffee Order"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#33251E] bg-[#140E0B] text-[#F5EFEA] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#33251E] px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-[#33251E] bg-[#1D1511] text-[#DDA05E]">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F5EFEA]">
                    Your Order
                  </h2>
                  <p className="text-xs text-[#B5A496]">
                    {cartCount} {cartCount === 1 ? "item" : "items"} selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label="Close order drawer"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#33251E] bg-[#1D1511] text-[#B5A496] transition-colors hover:border-[#C98A4B]/60 hover:text-[#F5EFEA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 grid h-16 w-16 place-items-center rounded-full border border-[#33251E] bg-[#1D1511] text-[#C98A4B]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-xl text-[#F5EFEA]">
                    Your cup is waiting
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#B5A496]">
                    Explore our single-origin espresso drinks and artisan
                    pastries to begin your order.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      navigate("/menu");
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-6 py-2.5 text-sm font-semibold text-[#0D0907]"
                  >
                    Browse Menu
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map(({ item, quantity }) => (
                    <li
                      key={item.id}
                      className="flex gap-4 rounded-2xl border border-[#33251E] bg-[#1D1511] p-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-display text-base font-medium text-[#F5EFEA]">
                              {item.name}
                            </h4>
                            <p className="tabular-nums text-xs text-[#DDA05E]">
                              Rs. {item.price.toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#8C7A6B] transition-colors hover:text-[#DDA05E]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 rounded-full border border-[#33251E] bg-[#140E0B] px-2 py-1">
                            <button
                              type="button"
                              onClick={() => changeQuantity(item.id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="grid h-6 w-6 place-items-center rounded-full text-[#B5A496] hover:bg-[#1D1511] hover:text-[#F5EFEA]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="tabular-nums min-w-5 text-center text-xs font-semibold text-[#F5EFEA]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => changeQuantity(item.id, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="grid h-6 w-6 place-items-center rounded-full text-[#B5A496] hover:bg-[#1D1511] hover:text-[#F5EFEA]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="tabular-nums text-sm font-semibold text-[#F5EFEA]">
                            Rs. {(item.price * quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#33251E] bg-[#0D0907]/80 px-6 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-[#B5A496]">Subtotal</span>
                  <span className="tabular-nums font-display text-2xl font-semibold text-[#F5EFEA]">
                    Rs. {cartTotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="rounded-full border border-[#33251E] bg-[#1D1511] px-4 py-3 text-xs font-medium text-[#B5A496] transition-colors hover:border-[#C98A4B]/50 hover:text-[#F5EFEA]"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-6 py-3 text-sm font-semibold text-[#0D0907] shadow-[0_8px_24px_rgba(201,138,75,0.28)] transition-transform hover:-translate-y-0.5"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
