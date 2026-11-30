import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addToCartAction } from "../stores/cartStore";
import { useEffect, useState } from "react";

export default function NewBooks() {
  const [newBooks, setNewBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 20;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const categoryStyles = {
    1: {
      bgColor: '#c99e71ff',
      textColor: '#8d6f16ff',
      image: 'https://i.pinimg.com/1200x/76/09/00/760900f57e9b3e207573e1d0b801f780.jpg',
    },
  };
  const currentStyle = categoryStyles[1] || {
    bgColor: "#f9f9f9",
    textColor: "#333",
  };

  useEffect(() => {
    const fetchNewBooks = async () => {
      setLoading(true);
      setError(null);

      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
      const dateStr = fiveDaysAgo.toISOString().split("T")[0];

      try {
        const res = await axios.get(`http://localhost:5000/api/books?createdAfter=${dateStr}`);
        setNewBooks(res.data);
      } catch (err) {
        setError("Failed to fetch new books.");
      } finally {
        setLoading(false);
      }
    };

    fetchNewBooks();
  }, []);

  const handleAddToCart = (book) => {
    dispatch(addToCartAction({ ...book, quantity: 1 }));
  };

  const handleViewDetail = (bookId) => {
    navigate(`/product/${bookId}`);
  };

  // Pagination logic
  const indexOfLastBook = currentPage * booksPerPage;
  const indexOfFirstBook = indexOfLastBook - booksPerPage;
  const currentBooks = newBooks.slice(indexOfFirstBook, indexOfLastBook);
  const totalPages = Math.ceil(newBooks.length / booksPerPage);

  return (
    <div className="container mt-4">
      <div
        className="mb-4 rounded p-4 d-flex align-items-center"
        style={{
          backgroundColor: currentStyle.bgColor,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: currentStyle.textColor,
          minHeight: '180px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.75)',
            borderRadius: '1rem',
            padding: '1rem 1.5rem',
            maxWidth: '70%',
            backdropFilter: 'blur(4px)',
          }}
        >
          <h3 className="mb-4">📚 New Books (Last 5 Days)</h3>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-danger">{error}</p>}

      {currentBooks.length === 0 && !loading ? (
        <p>No new books found.</p>
      ) : (
        currentBooks.map((book) => (
          <div
            key={book.id}
            className="d-flex mb-4 pb-4 border-bottom align-items-start flex-wrap"
          >
            <img
              src={book.coverImage || "https://via.placeholder.com/150x250?text=No+Image"}
              alt={book.title}
              onClick={() => handleViewDetail(book.id)}
              style={{
                width: "120px",
                height: "180px",
                objectFit: "cover",
                borderRadius: "6px",
                cursor: "pointer",
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
              }}
              className="me-4"
            />

            <div style={{ flex: 1, minWidth: "260px" }}>
              <h5 className="fw-bold">{book.title}</h5>
              <p className="mb-1">{book.author?.name || "Unknown Author"}</p>
              <p className="mb-1"><i className="bi bi-book me-2" /> Hardback</p>

              <div className="mb-2">
                <span className="text-decoration-line-through text-danger me-2">
                  ${parseFloat(book.originalPrice || book.price * 1.2).toFixed(2)}
                </span>
                <span className="fw-bold">${parseFloat(book.price || 0).toFixed(2)}</span>
              </div>

              {book.description && (
                <p style={{ maxWidth: "600px", fontSize: "0.9rem" }}>
                  {book.description.slice(0, 220)}...
                </p>
              )}

              <button
                      onClick={() => handleAddToCart(book)}
                      className="btn btn-danger w-70 mt-2 rounded-pill"
                      style={{ fontSize: "0.7rem" }}
                    >
                      ADD TO CART
                    </button>
            </div>
          </div>
        ))
      )}

    
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <nav>
            <ul className="pagination">
              <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)}>Previous</button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => (
                <li
                  key={i + 1}
                  className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
                >
                  <button className="page-link" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)}>Next</button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
