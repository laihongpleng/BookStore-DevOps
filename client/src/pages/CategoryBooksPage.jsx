
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addToCartAction, resetCartStatus } from "../stores/cartStore";
import { CheckCircle, AlertCircle, X } from "lucide-react";

const categoryNames = {
  1: "Fantasy",
  2: "Romance",
  3: "Mystery, Thrillers & Crime",
  4: "Science Fiction",
};

const categoryStyles = {
  1: {
    bgColor: "#f5e8ff",
    textColor: "#6f42c1",
    image: "https://i.pinimg.com/1200x/78/77/dd/7877dd966637b7099e2d1897e1fafb0f.jpg",
  },
  2: {
    bgColor: "#ffe5ec",
    textColor: "#d63384",
    image: "https://i.pinimg.com/1200x/e4/61/b3/e461b30230ce1f70a8a97018eeaef2a0.jpg",
  },
  3: {
    bgColor: "#3090d4ff",
    textColor: "#0d6efd",
    image: "https://i.pinimg.com/1200x/27/46/ae/2746ae1e9f480a1a5c459355340449aa.jpg",
  },
  4: {
    bgColor: "#e0f7fa",
    textColor: "#00796b",
    image: "https://i.pinimg.com/736x/84/1f/74/841f7466698c8fb7fadf54373ae4c5fb.jpg",
  },
};

export default function CategoryBooksPage() {
  const { id } = useParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const category = categoryNames[id];

    if (!category) {
      setBooks([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    axios
      .get(
        `http://localhost:5000/api/books/category/${encodeURIComponent(category)}`
      )
      .then((res) => {
        setBooks(Array.isArray(res.data.books) ? res.data.books : []);
      })
      .catch((err) => {
        console.error("Error loading books:", err);
        setBooks([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const handleAddToCart = async (book) => {
    try {
      await dispatch(
        addToCartAction({
          ...book,
          id: book._id,
          quantity: 1,
        })
      ).unwrap();

      setToast({
        message: `${book.title} added to cart successfully!`,
        type: "success",
      });

      dispatch(resetCartStatus());
    } catch (error) {
      console.error("Failed to add to cart:", error);

      setToast({
        message: error.message || "Failed to add product to cart.",
        type: "danger",
      });
    }
  };

  const handleViewDetail = (bookId) => {
    navigate(`/product/${bookId}`);
  };

  const currentStyle = categoryStyles[id] || {
    bgColor: "#f8f9fa",
    textColor: "#343a40",
    image: "/images/banners/default.jpg",
  };

  return (
    <div className="container py-4">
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

      <div
        className="mb-4 rounded p-4 d-flex align-items-center"
        style={{
          backgroundColor: currentStyle.bgColor,
          backgroundImage: `url(${currentStyle.image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: currentStyle.textColor,
          minHeight: "180px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.75)",
            borderRadius: "1rem",
            padding: "1rem 1.5rem",
            maxWidth: "70%",
            backdropFilter: "blur(4px)",
          }}
        >
          <h2 className="mb-1">
            Books in {categoryNames[id] || "Category"}
          </h2>

          <p className="mb-0">
            Browse the best titles in{" "}
            {categoryNames[id]?.toLowerCase() || "the selected"} category.
          </p>
        </div>
      </div>

      {loading ? (
        <p>Loading books...</p>
      ) : books.length === 0 ? (
        <p>No books found in this category.</p>
      ) : (
        <div className="row p-0 m-0 my-3">
          {books.map((book) => (
            <div
              key={book._id}
              className="col-lg-3 col-md-4 col-sm-6 mb-3"
            >
              <div className="card h-100">
                <img
                  src={
                    book.image ||
                    "https://via.placeholder.com/150x250?text=No+Image"
                  }
                  alt={book.title || "Book Image"}
                  style={{
                    width: "100%",
                    height: "250px",
                    objectFit: "contain",
                    borderRadius: "0.25rem 0.25rem 0 0",
                    transition: "transform 0.3s ease",
                    cursor: "pointer",
                  }}
                  className="card-img-top"
                  onClick={() => handleViewDetail(book._id)}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(0.9)")
                  }
                />

                <div className="card-body d-flex flex-column">
                  <p className="card-text text-muted mb-1">
                    <small>{book.author || "Author Name"}</small>
                  </p>

                  <h6 className="card-title">
                    {book.title || "Default Name"}
                  </h6>

                  <div className="mt-auto flex-column justify-content-center">
                    <p className="card-text mb-0">
                      <span className="fw-bold">
                        ${Number(book.price || 0).toFixed(2)}
                      </span>
                    </p>

                    <button
                      onClick={() => handleAddToCart(book)}
                      className="btn btn-danger w-70 mt-2 rounded-pill"
                      style={{ fontSize: "0.7rem" }}
                    >
                      ADD TO CART
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
