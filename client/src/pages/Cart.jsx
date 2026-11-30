
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  getCartItemsAction,
  updateCartItemAction,
  removeFromCartAction,
} from "../stores/cartStore";
import { Trash2 } from "lucide-react";

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems = [] } = useSelector(
    (state) => state.carts || {}
  );

  const [initialLoading, setInitialLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [quantities, setQuantities] = useState({});
  const [updatingItems, setUpdatingItems] = useState({});
  const [removingItems, setRemovingItems] = useState({});

  useEffect(() => {
    async function loadCart() {
      try {
        await dispatch(getCartItemsAction()).unwrap();
      } catch (error) {
        setLoadError(error.message || "Failed to load cart.");
      } finally {
        setInitialLoading(false);
      }
    }

    loadCart();
  }, [dispatch]);

  const updateQty = async (itemId, originalQty) => {
    const quantity = Math.max(
      1,
      Number(quantities[itemId] ?? originalQty) || 1
    );

    setQuantities((previous) => ({
      ...previous,
      [itemId]: quantity,
    }));

    if (quantity === originalQty) {
      setQuantities((previous) => {
        const updated = { ...previous };
        delete updated[itemId];
        return updated;
      });
      return;
    }

    setUpdatingItems((previous) => ({
      ...previous,
      [itemId]: true,
    }));

    try {
      await dispatch(
        updateCartItemAction({
          id: itemId,
          qty: quantity,
        })
      ).unwrap();

      setQuantities((previous) => {
        const updated = { ...previous };
        delete updated[itemId];
        return updated;
      });
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert(error.message || "Failed to update quantity.");

      setQuantities((previous) => {
        const updated = { ...previous };
        delete updated[itemId];
        return updated;
      });
    } finally {
      setUpdatingItems((previous) => ({
        ...previous,
        [itemId]: false,
      }));
    }
  };

  const removeItem = async (itemId) => {
    setRemovingItems((previous) => ({
      ...previous,
      [itemId]: true,
    }));

    try {
      await dispatch(removeFromCartAction(itemId)).unwrap();
    } catch (error) {
      console.error("Error removing item:", error);
      alert(error.message || "Failed to remove item.");
    } finally {
      setRemovingItems((previous) => ({
        ...previous,
        [itemId]: false,
      }));
    }
  };

  const total = cartItems.reduce(
    (acc, item) =>
      acc + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  if (initialLoading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading your cart...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center">
          {loadError}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="text-center text-purple mb-4">
        🛒 Your Shopping Cart
      </h2>

      {cartItems.length === 0 ? (
        <div
          className="alert alert-info text-center d-flex flex-column align-items-center justify-content-center p-3"
          style={{ maxWidth: "300px", margin: "0 auto", fontSize: "14px" }}
        >
          <p className="mb-2">Your cart is empty.</p>
          <img
            src="https://i.pinimg.com/1200x/c6/0f/ea/c60fea3ac3aab2e82c2f7ea901ef55f6.jpg"
            alt="Empty cart"
            style={{
              width: "60px",
              height: "60px",
              objectFit: "cover",
              borderRadius: "8px",
            }}
          />
        </div>
      ) : (
        <div className="row">
          {cartItems.map((item) => (
            <div
              key={item._id}
              className="col-12 mb-3 p-3 border rounded shadow-sm d-flex align-items-center"
            >
              <img
                src={item.image || "https://placehold.co/80x80?text=No+Image"}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://placehold.co/80x80?text=No+Image";
                }}
                alt={item.bookName}
                className="img-thumbnail"
                style={{
                  width: "80px",
                  height: "80px",
                  objectFit: "cover",
                }}
              />

              <div className="ms-3 flex-grow-1">
                <h5 className="mb-1">{item.bookName}</h5>
                <p className="text-muted mb-0">
                  ${Number(item.price).toFixed(2)}
                </p>
              </div>

              <div className="me-3 text-center">
                <input
                  type="number"
                  min="1"
                  value={quantities[item._id] ?? item.quantity}
                  onChange={(e) =>
                    setQuantities((previous) => ({
                      ...previous,
                      [item._id]: e.target.value,
                    }))
                  }
                  onBlur={() => updateQty(item._id, item.quantity)}
                  className="form-control"
                  style={{ width: "80px" }}
                  disabled={updatingItems[item._id]}
                />

                {updatingItems[item._id] && (
                  <small className="text-primary">Saving...</small>
                )}
              </div>

              <button
                className="btn btn-outline-danger"
                onClick={() => removeItem(item._id)}
                disabled={removingItems[item._id]}
              >

                <Trash2 size={18} />
              </button>
            </div>
          ))}

          <div className="col-12 text-end mt-4">
            <h4 className="fw-bold">
              Total: ${total.toFixed(2)}
            </h4>

            <button
              className="btn btn-primary mt-2 me-2"
              disabled={cartItems.length === 0}
              onClick={() => navigate("/checkout")}
            >
              Checkout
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
