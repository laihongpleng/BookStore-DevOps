
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { CreditCard, Package, CircleDollarSign } from "lucide-react";
import { clearCart } from "../stores/cartStore";
import axios from "axios";

const MessageModal = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Order Status</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <p>{message}</p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </div>
  );
};

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.carts.cartItems || []);

  const [formData, setFormData] = useState({
    shipping_name: "",
    shipping_phone: "",
    shipping_address: "",
    payment_method: "ABA",
    promoCode: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const total = cartItems
    .reduce((acc, item) => acc + item.price * item.quantity, 0)
    .toFixed(2);
  const shippingTotal = (0).toFixed(2); // Adjust if needed
  const grandTotal = (parseFloat(total) + parseFloat(shippingTotal)).toFixed(2);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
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

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Please log in to checkout.");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(
        "http://localhost:3000/api/orders/checkout",
        {
          payment_method: formData.payment_method,
          shipping_info: {
            name: formData.shipping_name.trim(),
            address: formData.shipping_address.trim(),
            phone: formData.shipping_phone.trim(),
          },
          // You can also pass promoCode if you implement it server side
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setMessage("✅ Checkout successful! Redirecting...");
        dispatch(clearCart());
        setTimeout(() => navigate("/ThankYou"), 3000);
      } else {
        setMessage("Checkout failed. Please try again.");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setMessage("An error occurred during checkout. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container my-5">
      <h2 className="text-center mb-4">Secure Checkout</h2>
      <form onSubmit={handlePlaceOrder} className="row g-5">
        {/* Shipping Form */}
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

        {/* Order Summary */}
        <div className="col-lg-5">
          <div className="card border shadow-sm top-0">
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
                  <button type="button" className="btn btn-outline-primary">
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
                disabled={loading}
              >
                {loading ? (
                  <div
                    className="spinner-border spinner-border-sm text-light"
                    role="status"
                  ></div>
                ) : (
                  "PLACE ORDER"
                )}
              </button>

              <p className="text-muted small mt-3 text-center">
                By placing your order, you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </form>

      {/* Modal */}
      <MessageModal message={message} onClose={() => setMessage("")} />
    </div>
  );
}
