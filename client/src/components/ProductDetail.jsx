
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addToCartAction, resetCartStatus } from "../stores/cartStore";
import { CheckCircle, AlertCircle, X } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);

  const dispatch = useDispatch();

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduct(null);

      try {
        const response = await axios.get(
          `http://localhost:5000/api/books/${id}`
        );

        setProduct(response.data.book);
      } catch (error) {
        console.error("Error loading product:", error);
        setError(
          error.response?.data?.message || "Failed to load product."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const handleAddToCart = async () => {
    try {
      setAddingToCart(true);

      await dispatch(
        addToCartAction({
          ...product,
          id: product._id,
          quantity: 1,
        })
      ).unwrap();

      setToast({
        message: `${product.title} added to cart successfully!`,
        type: "success",
      });

      dispatch(resetCartStatus());
    } catch (error) {
      console.error("Failed to add to cart:", error);

      setToast({
        message: error.message || "Failed to add product to cart.",
        type: "danger",
      });
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="container p-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container p-5 text-center">
        <p className="text-danger">
          {error || "Product not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="container my-5">
      {toast && (
        <div
          className={`alert alert-${toast.type} shadow d-flex align-items-center justify-content-between`}
          role="alert"
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: 2000,
            minWidth: "280px",
            maxWidth: "400px",
            borderRadius: "12px",
          }}
        >
          <div className="d-flex align-items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}

            <span>{toast.message}</span>
          </div>

          <button
            type="button"
            className="btn p-1 ms-3"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="row">
        <div className="col-md-5 d-flex justify-content-center align-items-center">
          <img
            src={
              product.image ||
              "https://placehold.co/300x450?text=No+Image"
            }
            alt={product.title}
            className="img-fluid"
            onError={(e) => {
              e.currentTarget.src =
                "https://placehold.co/300x450?text=No+Image";
            }}
            style={{
              maxHeight: "550px",
              objectFit: "contain",
            }}
          />
        </div>

        <div className="col-md-7">
          <h1 className="mb-3">{product.title}</h1>

          <p className="text-muted">
            By {product.author || "Unknown Author"}
          </p>

          <p>
            <strong>Category:</strong>{" "}
            {product.category || "Not available"}
          </p>

          <p>
            <strong>Description:</strong>{" "}
            {product.description || "No description available."}
          </p>

          <p>
            <strong>Stock:</strong> {product.stock ?? 0}
          </p>

          <p>
            <strong>Price:</strong>{" "}
            <span className="fw-bold text-success">
              ${Number(product.price || 0).toFixed(2)}
            </span>
          </p>

          <button
            onClick={handleAddToCart}
            className="btn btn-danger rounded-pill"
            disabled={product.stock <= 0 || addingToCart}
            style={{ fontSize: "0.99rem" }}
          >
            {product.stock <= 0
              ? "Out of Stock"
              : addingToCart
                ? "Adding..."
                : "ADD TO CART"}
          </button>
        </div>
      </div>
    </div>
  );
}
