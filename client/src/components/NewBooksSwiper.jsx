
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addToCartAction, resetCartStatus } from "../stores/cartStore";
import { CheckCircle, AlertCircle, X } from "lucide-react";

import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination, Navigation, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function NewBooksSwiper() {
  const [newBooks, setNewBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [addingBookId, setAddingBookId] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchNewBooks() {
      setLoading(true);
      setError(null);

      const twentyDaysAgo = new Date();
      twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

      const dateStr = twentyDaysAgo.toISOString();

      try {
        const res = await axios.get(
          `http://localhost:5000/api/books?createdAfter=${encodeURIComponent(dateStr)}`
        );

        setNewBooks(res.data.books || []);
      } catch (err) {
        console.error("Error loading new books:", err);
        setError("Failed to fetch new books.");
      } finally {
        setLoading(false);
      }
    }

    fetchNewBooks();
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const handleAddToCart = async (book) => {
    try {
      setAddingBookId(book._id);

      await dispatch(
        addToCartAction({
          ...book,
          id: book._id,
          quantity: 1
        })
      ).unwrap();

      setToast({
        message: `${book.title} added to cart successfully!`,
        type: "success"
      });

      dispatch(resetCartStatus());
    } catch (error) {
      console.error("Failed to add to cart:", error);

      setToast({
        message: error.message || "Failed to add product to cart.",
        type: "danger"
      });
    } finally {
      setAddingBookId(null);
    }
  };

  const handleViewDetail = (id) => {
    navigate(`/product/${id}`);
  };

  if (loading) {
    return <p className="text-center mt-5">Loading new books...</p>;
  }

  if (error) {
    return <p className="text-danger text-center mt-5">{error}</p>;
  }

  if (newBooks.length === 0) {
    return <p className="text-center mt-5">No new books found.</p>;
  }

  return (
    <div className="container mt-3">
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
            borderRadius: "12px"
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

      <h2
        className="text-center fw-bold mb-4"
        style={{ color: "purple" }}
      >
        New Arrival Books
      </h2>

      <Swiper
        modules={[EffectCoverflow, Pagination, Navigation, Autoplay]}
        effect="coverflow"
        grabCursor
        centeredSlides
        loop
        autoplay={{
          delay: 2500,
          disableOnInteraction: false
        }}
        pagination={{ clickable: true }}
        navigation
        style={{ paddingBottom: "40px" }}
        coverflowEffect={{
          rotate: 30,
          stretch: 0,
          depth: 100,
          modifier: 2.5,
          slideShadows: true
        }}
        breakpoints={{
          0: { slidesPerView: 1.2 },
          576: { slidesPerView: 2 },
          768: { slidesPerView: 2 },
          992: { slidesPerView: 2.5 },
          1200: { slidesPerView: 3 }
        }}
      >
        {newBooks.map((book) => (
          <SwiperSlide key={book._id}>
            <div
              className="card text-center shadow"
              style={{
                width: "18rem",
                margin: "auto"
              }}
            >
              <img
                src={
                  book.image ||
                  "https://via.placeholder.com/150x250?text=No+Image"
                }
                className="card-img-top"
                alt={book.title}
                style={{
                  height: "250px",
                  objectFit: "contain",
                  cursor: "pointer"
                }}
                onClick={() => handleViewDetail(book._id)}
              />

              <div className="card-body d-flex flex-column">
                <p>{book.author || "Unknown Author"}</p>

                <h6 className="card-title">
                  {book.title}
                </h6>

                <p className="card-text fw-bold">
                  ${Number(book.price || 0).toFixed(2)}
                </p>

                <button
                  className="btn btn-danger mt-auto"
                  style={{
                    color: "white",
                    borderRadius: "50px"
                  }}
                  onClick={() => handleAddToCart(book)}
                  disabled={book.stock <= 0 || addingBookId === book._id}
                >
                  {book.stock <= 0
                    ? "Out of Stock"
                    : addingBookId === book._id
                      ? "Adding..."
                      : "ADD TO CART"}
                </button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
