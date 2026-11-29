import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  getCartItemsAction,
  updateCartItemAction,
  removeFromCartAction,
  resetCartStatus,
} from "../stores/cartStore";

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Destructure lastAction here to control alert behavior
  const { cartItems = [], status, error, lastAction } = useSelector(
    (state) => state.carts || {}
  );

  useEffect(() => {
    dispatch(getCartItemsAction());
  }, [dispatch]);

  // Alert only when an item is successfully added to cart
  useEffect(() => {
    if (status === "success" && lastAction === "addToCart") {
      alert("Item added to cart!");
      dispatch(resetCartStatus()); // reset status & lastAction to prevent repeated alerts
    }
  }, [status, lastAction, dispatch]);

  const updateQty = (id, qty) => {
    const quantity = qty < 1 ? 1 : qty;
    dispatch(updateCartItemAction({ id, qty: quantity }));
  };

  const removeItem = async (cartItemId) => {
  if (!cartItemId) {
    console.error("❌ cartItemId is undefined when trying to remove item.");
    return;
  }
  try {
    await dispatch(removeFromCartAction(cartItemId));
    dispatch(getCartItemsAction()); // Refresh cart after removal
  } catch (error) {
    console.error("Error removing item:", error);
  }
};


  const total = cartItems?.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="container py-4">
      <h2 className="text-center text-purple mb-4">🛒 Your Shopping Cart</h2>

      {status === "loading" ? (
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger text-center">Error: {error}</div>
      ) : cartItems.length === 0 ? (
        <div
          className="alert alert-info text-center d-flex flex-column align-items-center justify-content-center p-2"
          style={{ maxWidth: "300px", margin: "0 auto", fontSize: "14px" }}
        >
          <p className="mb-2">Your cart is empty.</p>
          <img
            src="https://i.pinimg.com/1200x/c6/0f/ea/c60fea3ac3aab2e82c2f7ea901ef55f6.jpg"
            alt="Empty cart"
            style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "8px" }}
          />
        </div>
      ) : (
        <div className="row">
          {cartItems.map((item, index) => {
            if (!item.book_id) {
              console.error("⚠️ Book ID is missing for cart item:", item);
              return null;
            }
            const id = item.book_id;

            return (
              <div
                key={`${id}-${index}`}
                className="col-12 mb-3 p-3 border rounded shadow-sm d-flex align-items-center"
              >
                <img
                  src={item.image || "https://placehold.co/80x80?text=No+Image"}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://placehold.co/80x80?text=No+Image";
                  }}
                  alt={item.title}
                  className="img-thumbnail"
                  style={{ width: "80px", height: "80px", objectFit: "cover" }}
                />
                <div className="ms-3 flex-grow-1">
                  <h5 className="mb-1">{item.title}</h5>
                  <p className="text-muted mb-0">${item.price}</p>
                </div>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateQty(id, parseInt(e.target.value || "1"))}
                  className="form-control me-3"
                  style={{ width: "80px" }}
                />
                <button
                  className="btn btn-outline-danger"
                  onClick={() => removeItem(item.cart_item_id)}
                  disabled={status === "loading"}
                >
                  {status === "loading" ? (
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    ></span>
                  ) : (
                    "Remove"
                  )}
                </button>
              </div>
            );
          })}

          <div className="col-12 text-end mt-4">
            <h4 className="fw-bold">Total: ${total?.toFixed(2)}</h4>
            <button
              className="btn btn-primary mt-2 me-2"
              disabled={cartItems.length === 0 || status === "loading"}
              onClick={() => navigate("/checkout")}
            >
              {status === "loading" ? (
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                ></span>
              ) : (
                "Checkout"
              )}
            </button>
            <Link to="/" className="btn btn-outline-secondary mt-2">
              Back to shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
