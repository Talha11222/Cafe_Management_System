
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coffee,
  MapPin,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import {
  createOrder,
  type CreatedOrder,
} from "../../services/api";

import "./CheckoutPage.css";

type OrderType = "delivery" | "pickup";
type PaymentMethod = "cod" | "pickup";

export default function CheckoutPage() {
  const {
    cart,
    cartCount,
    cartTotal,
    clearCart,
  } = useCart();

  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] =
    useState<CreatedOrder | null>(null);

  const handleOrderTypeChange = (type: OrderType) => {
    setOrderType(type);
    setPaymentMethod(type === "delivery" ? "cod" : "pickup");
    setMessage("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setMessage("");

    if (isSubmitting) return;

    if (cart.length === 0) {
      setMessage("Your cart is empty. Please add products first.");
      return;
    }

    if (orderType === "delivery" && !address.trim()) {
      setMessage("Please enter your delivery address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createOrder({
        name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        order_type: orderType,
        delivery_address:
          orderType === "delivery" ? address.trim() : undefined,
        instructions: instructions.trim() || undefined,
        items: cart.map(({ item, quantity }) => ({
          id: item.id,
          quantity,
        })),
      });

      setCreatedOrder(result.order);
      setMessage(result.message);

      // Clear cart only after successful backend submission.
      clearCart();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Successful order confirmation
  if (createdOrder) {
    return (
      <main className="checkout-page">
        <header className="checkout-header">
          <Link to="/" className="checkout-brand">
            <Coffee size={25} />
            <span>
              <strong>CAFE HOUSE</strong>
              <small>THE ART OF GOOD COFFEE</small>
            </span>
          </Link>
        </header>

        <section className="checkout-empty">
          <CheckCircle2
            size={55}
            strokeWidth={1.3}
            color="#c89a58"
          />

          <h1>Your order is confirmed!</h1>

          <p>
            Thank you, {createdOrder.customer.name}.
            Your Cafe House order has been successfully submitted.
          </p>

          <div style={{ margin: "24px 0", lineHeight: 2 }}>
            <strong>Order ID: {createdOrder.order_id}</strong>
            <br />
            <strong>
              Total: Rs.{" "}
              {createdOrder.total.toLocaleString("en-PK")}
            </strong>
            <br />
            <span>Payment: {createdOrder.payment_method}</span>
            <br />
            <span>Status: {createdOrder.status}</span>
          </div>

          <Link to="/" className="checkout-primary-button">
            BACK TO HOME <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="checkout-page">
        <header className="checkout-header">
          <Link to="/" className="checkout-brand">
            <Coffee size={25} />
            <span>
              <strong>CAFE HOUSE</strong>
              <small>THE ART OF GOOD COFFEE</small>
            </span>
          </Link>
        </header>

        <section className="checkout-empty">
          <ShoppingBag size={48} strokeWidth={1.2} />
          <h1>Your cart is empty</h1>
          <p>
            Your next favourite coffee is waiting for you.
            Explore our menu and add something delicious.
          </p>
          <Link to="/menu" className="checkout-primary-button">
            EXPLORE OUR MENU <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-background-glow" />

      <header className="checkout-header">
        <Link to="/" className="checkout-brand">
          <Coffee size={25} />
          <span>
            <strong>CAFE HOUSE</strong>
            <small>THE ART OF GOOD COFFEE</small>
          </span>
        </Link>

        <div className="checkout-secure-label">
          <CheckCircle2 size={15} />
          GUEST CHECKOUT
        </div>
      </header>

      <div className="checkout-container">
        <Link to="/menu" className="checkout-back-link">
          <ArrowLeft size={16} />
          BACK TO MENU
        </Link>

        <div className="checkout-heading">
          <span>ALMOST THERE</span>
          <h1>Complete your <em>order.</em></h1>
          <p>
            Freshly prepared coffee, made just the way you like it.
          </p>
        </div>

        <form
          className="checkout-layout"
          onSubmit={handleSubmit}
        >
          <div className="checkout-form-column">
            {/* ORDER TYPE */}
            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span className="checkout-step-number">01</span>
                <div>
                  <h2>How would you like your order?</h2>
                  <p>Choose delivery or collect it from our café.</p>
                </div>
              </div>

              <div className="checkout-order-types">
                <button
                  type="button"
                  className={`checkout-type-option ${
                    orderType === "delivery" ? "active" : ""
                  }`}
                  onClick={() => handleOrderTypeChange("delivery")}
                  disabled={isSubmitting}
                >
                  <Truck size={24} />
                  <span>
                    <strong>Home Delivery</strong>
                    <small>Delivered to your doorstep</small>
                  </span>
                  <span className="checkout-radio">
                    {orderType === "delivery" && <span />}
                  </span>
                </button>

                <button
                  type="button"
                  className={`checkout-type-option ${
                    orderType === "pickup" ? "active" : ""
                  }`}
                  onClick={() => handleOrderTypeChange("pickup")}
                  disabled={isSubmitting}
                >
                  <MapPin size={24} />
                  <span>
                    <strong>Café Pickup</strong>
                    <small>Collect your order at the café</small>
                  </span>
                  <span className="checkout-radio">
                    {orderType === "pickup" && <span />}
                  </span>
                </button>
              </div>

              {orderType === "pickup" && (
                <div className="checkout-pickup-info">
                  <MapPin size={19} />
                  <div>
                    <strong>Pickup at Cafe House</strong>
                    <p>
                      Collect your freshly prepared order
                      from our café counter. The pickup
                      location will be confirmed with your order.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* CUSTOMER INFORMATION */}
            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span className="checkout-step-number">02</span>
                <div>
                  <h2>Your details</h2>
                  <p>No account needed. Just your contact information.</p>
                </div>
              </div>

              <div className="checkout-fields">
                <label className="checkout-field full-width">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    autoComplete="name"
                    required
                    disabled={isSubmitting}
                  />
                </label>

                <label className="checkout-field">
                  <span>Phone Number *</span>
                  <input
                    type="tel"
                    placeholder="03XX XXXXXXX"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    autoComplete="tel"
                    required
                    disabled={isSubmitting}
                  />
                </label>

                <label className="checkout-field">
                  <span>Email Address <small>(Optional)</small></span>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    disabled={isSubmitting}
                  />
                </label>

                {orderType === "delivery" && (
                  <label className="checkout-field full-width">
                    <span>Delivery Address *</span>
                    <textarea
                      placeholder="House number, street, area and city"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      autoComplete="street-address"
                      rows={3}
                      required
                      disabled={isSubmitting}
                    />
                  </label>
                )}

                <label className="checkout-field full-width">
                  <span>Order Instructions <small>(Optional)</small></span>
                  <textarea
                    placeholder="Any special instructions for your order?"
                    value={instructions}
                    onChange={(event) =>
                      setInstructions(event.target.value)
                    }
                    rows={3}
                    disabled={isSubmitting}
                  />
                </label>
              </div>
            </section>

            {/* PAYMENT */}
            <section className="checkout-card">
              <div className="checkout-section-heading">
                <span className="checkout-step-number">03</span>
                <div>
                  <h2>Payment method</h2>
                  <p>Pay when you receive or collect your order.</p>
                </div>
              </div>

              <div className="checkout-payment-option">
                <div className="checkout-payment-icon">
                  <ShoppingBag size={21} />
                </div>

                <div>
                  <strong>
                    {paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Cash at Pickup"}
                  </strong>
                  <p>
                    {paymentMethod === "cod"
                      ? "Pay in cash when your order arrives."
                      : "Pay in cash when collecting your order."}
                  </p>
                </div>

                <CheckCircle2 size={19} />
              </div>
            </section>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="checkout-summary">
            <div className="checkout-summary-heading">
              <div>
                <span>YOUR SELECTION</span>
                <h2>Order Summary</h2>
              </div>
              <span className="checkout-summary-count">
                {cartCount} ITEMS
              </span>
            </div>

            <div className="checkout-summary-items">
              {cart.map(({ item, quantity }) => (
                <div
                  className="checkout-summary-item"
                  key={item.id}
                >
                  <img src={item.image} alt={item.name} />

                  <div className="checkout-summary-item-info">
                    <strong>{item.name}</strong>
                    <span>Quantity: {quantity}</span>
                  </div>

                  <strong className="checkout-item-price">
                    Rs.{" "}
                    {(item.price * quantity).toLocaleString("en-PK")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-calculation">
              <div>
                <span>Subtotal</span>
                <strong>
                  Rs. {cartTotal.toLocaleString("en-PK")}
                </strong>
              </div>

              <div>
                <span>
                  {orderType === "delivery"
                    ? "Delivery Charges"
                    : "Pickup Charges"}
                </span>
                <span>
                  {orderType === "delivery"
                    ? "To be confirmed"
                    : "No delivery fee"}
                </span>
              </div>
            </div>

            <div className="checkout-summary-total">
              <span>Order Subtotal</span>
              <strong>
                Rs. {cartTotal.toLocaleString("en-PK")}
              </strong>
            </div>

            {message && (
              <div
                className="checkout-message"
                role="alert"
                aria-live="polite"
                style={{ marginBottom: "14px" }}
              >
                <CheckCircle2 size={18} />
                <p>{message}</p>
              </div>
            )}

            <button
              type="submit"
              className="checkout-place-order-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "PLACING ORDER..." : "PLACE MY ORDER"}
              <ArrowRight size={18} />
            </button>

            <p className="checkout-summary-note">
              Your order will be saved securely in our order database.
            </p>

            <Link to="/menu" className="checkout-continue-shopping">
              <ArrowLeft size={14} />
              Continue shopping
            </Link>
          </aside>
        </form>

        {message && (
          <div
            className="checkout-message"
            role="status"
            aria-live="polite"
          >
            <CheckCircle2 size={20} />
            <p>{message}</p>
          </div>
        )}
      </div>

      <footer className="checkout-footer">
        <span>CAFE HOUSE</span>
        <p>GOOD COFFEE. GOOD MOOD.</p>
      </footer>
    </main>
  );
}
