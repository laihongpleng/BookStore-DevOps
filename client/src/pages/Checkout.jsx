
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { CreditCard, Package, CircleDollarSign } from "lucide-react";
import { clearCart } from "../stores/cartStore";
import api from "../services";


const MessageModal = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "15px",
      }}
    >
      <div
        className="card shadow-lg"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "450px",
          borderRadius: "12px",
        }}
      >
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Order Status</h5>

          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            aria-label="Close"
          ></button>
        </div>

        <div className="card-body text-center py-4">
          <p className="mb-0">{message}</p>
        </div>

        <div className="card-footer text-end">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};


export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector(
    (state) => state.carts?.cartItems || []
  );

  const [formData, setFormData] = useState({
    shipping_name: "",
    shipping_phone: "",
    shipping_address: "",
    payment_method: "ABA",
    promoCode: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const total = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  ).toFixed(2);

  const shippingTotal = "0.00";

  const grandTotal = (
    Number(total) + Number(shippingTotal)
  ).toFixed(2);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    if (
      !formData.shipping_name.trim() ||
      !formData.shipping_address.trim() ||
      !formData.shipping_phone.trim() ||
      !formData.payment_method
    ) {
      setMessage("Please fill in all shipping and payment fields.");
      return;
    }

    if (!/^\+?\d{7,15}$/.test(formData.shipping_phone.trim())) {
      setMessage("Please enter a valid phone number.");
      return;
    }

    const savedUser = localStorage.getItem("user");
    const user = savedUser ? JSON.parse(savedUser) : null;

    if (!user?.id) {
      setMessage("Please log in to checkout.");
      navigate("/login");
      return;
    }

    const items = cartItems.map((item) => ({
      bookId: item.bookId,
      quantity: Number(item.quantity),
    }));

    if (items.some((item) => !item.bookId || item.quantity < 1)) {
      setMessage("Some cart items are invalid. Please check your cart.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post("/orders", {
        customerId: user.id,
        items,
      });

      console.log("Order created:", response.data);

      setOrderPlaced(true);
      setMessage("Order placed successfully!");
      dispatch(clearCart());

    } catch (err) {
      console.error("Checkout error:", err.response?.data || err);

      setMessage(
        err.response?.data?.message ||
        "An error occurred during checkout. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setMessage("");

    if (orderPlaced) {
      setOrderPlaced(false);
      navigate("/ThankYou");
    }
  };

  return (
    <div className="container my-5">
      <h2 className="text-center mb-4">Secure Checkout</h2>

      <form onSubmit={handlePlaceOrder} className="row g-5">
        <div className="col-lg-7">
          <h4 className="mb-3">
            <Package size={20} className="me-2 text-primary" />
            Shipping Details
          </h4>

          <div className="mb-3">
            <input
              type="text"
              name="shipping_name"
              placeholder="Receiver's Name"
              className="form-control"
              value={formData.shipping_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <textarea
              name="shipping_address"
              placeholder="Shipping Address"
              className="form-control"
              value={formData.shipping_address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <input
              type="tel"
              name="shipping_phone"
              placeholder="Phone Number | +85512345678"
              className="form-control"
              value={formData.shipping_phone}
              onChange={handleChange}
              required
            />
          </div>

          <h4 className="mb-3 mt-4">
            <CreditCard size={20} className="me-2 text-primary" />
            Payment Details
          </h4>

          <select
            name="payment_method"
            className="form-select"
            value={formData.payment_method}
            onChange={handleChange}
            required
          >
            <option value="ABA">ABA</option>
            <option value="ACLEDA">ACLEDA</option>
            <option value="Canadia">Canadia</option>
          </select>
        </div>

        <div className="col-lg-5">
          <div className="card border shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-4 d-flex align-items-center">
                <CircleDollarSign size={20} className="me-2 text-primary" />
                Order Summary
              </h5>

              <div className="mb-3">
                <label className="form-label">Apply a promo code</label>
                <div className="input-group">
                  <input
                    type="text"
                    name="promoCode"
                    className="form-control"
                    placeholder="Enter code"
                    value={formData.promoCode}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    className="btn btn-outline-primary"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <ul className="list-group mb-3">
                <li className="list-group-item d-flex justify-content-between">
                  <span>Item Total</span>
                  <strong>${total}</strong>
                </li>

                <li className="list-group-item d-flex justify-content-between">
                  <span>Shipping</span>
                  <strong>${shippingTotal}</strong>
                </li>

                <li className="list-group-item d-flex justify-content-between">
                  <span>Total</span>
                  <strong>${grandTotal}</strong>
                </li>
              </ul>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading || cartItems.length === 0}
              >
                {loading ? "Processing..." : "PLACE ORDER"}
              </button>

              <p className="text-muted small mt-3 text-center">
                By placing your order, you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </form>

      <MessageModal
        message={message}
        onClose={handleCloseModal}
      />
    </div>
  );
}
