
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addToCartAction } from "../stores/cartStore";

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

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNewBooks = async () => {
      setLoading(true);
      setError(null);

      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
      const dateStr = fiveDaysAgo.toISOString().split("T")[0];

      try {
        const res = await axios.get(`http://localhost:3000/api/books?createdAfter=${dateStr}`);
        setNewBooks(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch (err) {
        setError("Failed to fetch new books.");
      } finally {
        setLoading(false);
      }
    };

    fetchNewBooks();
  }, []);

  const handleAddToCart = (book) => {
    dispatch(addToCartAction(book));
  };

  const handleViewDetail = (id) => {
    navigate(`/product/${id}`);
  };

  if (loading) return <p className="text-center mt-5">Loading new books…</p>;
  if (error) return <p className="text-danger text-center mt-5">{error}</p>;
  if (newBooks.length === 0) return <p className="text-center mt-5">No new books found.</p>;

  return (
    <div className="container mt-5">
      <h2 className="text-center fw-bold mb-4" style={{ color: "purple" }}>
        New Arrival Books (Last 5 Days)
      </h2>

      <Swiper
        modules={[EffectCoverflow, Pagination, Navigation, Autoplay]}
        effect="coverflow"
        grabCursor
        centeredSlides
        loop
        autoplay={{ delay: 2500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation
        style={{ paddingBottom: "40px" }}
        coverflowEffect={{
          rotate: 30,
          stretch: 0,
          depth: 100,
          modifier: 2.5,
          slideShadows: true,
        }}
        breakpoints={{
          0: { slidesPerView: 1.2 },
          576: { slidesPerView: 2 },
          768: { slidesPerView: 2 },
          992: { slidesPerView: 2.5 },
          1200: { slidesPerView: 3 },
        }}
      >
        {newBooks.map((book) => (
          <SwiperSlide key={book.id}>
            <div className="card text-center shadow" style={{ width: "18rem", margin: "auto" }}>
              <img
                src={book.coverImage || book.image || "https://via.placeholder.com/150x250?text=No+Image"}
                className="card-img-top"
                alt={book.title}
                style={{ height: "250px", objectFit: "cover", cursor: "pointer" }}
                onClick={() => handleViewDetail(book.id)}
              />
              <div className="card-body d-flex flex-column">
                <p>{book.author?.name || "Unknown Author"}</p>
                <h6 className="card-title">{book.title}</h6>
                <p className="card-text">
                  {book.originalPrice && (
                    <span className="text-danger text-decoration-line-through me-1">
                      ${parseFloat(book.originalPrice).toFixed(2)}
                    </span>
                  )}
                  <span className="fw-bold">${parseFloat(book.price || 0).toFixed(2)}</span>
                </p>
                <button
                  className="btn btn-danger mt-auto"
                  style={{
                    backgroundColor: "#f71930ff",
                    color: "white",
                    borderRadius: "50px",
                  }}
                  onClick={() => handleAddToCart(book)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
