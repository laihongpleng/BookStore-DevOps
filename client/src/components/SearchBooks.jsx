import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import { addToCartAction } from "../stores/cartStore";

// Helper to extract query parameter
function useQueryParam(param) {
  const search = new URLSearchParams(useLocation().search);
  return search.get(param);
}

export default function SearchBooks() {
  const query = useQueryParam("query");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleViewDetail = (id) => {
    navigate(`/product/${id}`);
  };

  const handleAddToCart = (book) => {
    dispatch(addToCartAction(book));
  };

  useEffect(() => {
    if (!query?.trim()) return;

    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(
          `http://localhost:3000/api/books/search?query=${encodeURIComponent(query)}`
        );

        const books = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

        setResults(books);
      } catch (err) {
        setError("Failed to fetch search results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Search Results for "{query}"</h3>

      {loading && <p>Loading...</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && results.length === 0 && <p>No results found</p>}

      <div className="row p-0 m-0 my-3">
        {results.map((book) => (
          <div key={book.id} className="col-lg-2 col-md-3 col-sm-4 mb-3">
            <div className="card h-100">
              <img
                src={book.coverImage || 'https://via.placeholder.com/150x250?text=No+Image'}
                alt={book.title || 'Book Image'}
                style={{
                  width: '100%',
                  height: '250px',
                  objectFit: 'contain',
                  borderRadius: '0.25rem 0.25rem 0 0',
                  transition: 'transform 0.3s ease',
                  cursor: 'pointer'
                }}
                className="card-img-top"
                onClick={() => handleViewDetail(book.id)}
                onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(0.9)')}
              />
              <div className="card-body d-flex flex-column">
                <p className="card-text text-muted mb-1">
                  <small>{book.author?.name || 'Author Name'}</small>
                </p>
                <h6 className="card-title">{book.title || 'Default Name'}</h6>

                <div className="mt-auto flex-column justify-content-center">
                  <p className="card-text mb-0">
                    <span className="text-decoration-line-through text-danger me-2">
                      ${parseFloat(book.originalPrice || book.price * 1.2 || 0).toFixed(2)}
                    </span>
                    <span className="fw-bold">
                      ${parseFloat(book.price || 0).toFixed(2)}
                    </span>
                  </p>
                  <button
                    onClick={() => handleAddToCart(book)}
                    className="btn btn-danger w-70 mt-2 rounded-pill"
                    style={{ fontSize: '0.7rem' }}
                  >
                    ADD TO CART
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
