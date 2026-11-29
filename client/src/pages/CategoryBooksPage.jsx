
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from 'react-redux';
import { addToCartAction, resetCartStatus } from '../stores/cartStore';

const categoryNames = {
  1: "Fantasy",
  2: "Romance",
  3: "Mystery, Thrillers & Crime",
  4: "Science Fiction",
  5: "Horror",
  6: "Comics & Graphic Novels",
  7: "Manga",
  8: "Kids"
};

const categoryStyles = {
  1: {
    bgColor: '#f5e8ff',
    textColor: '#6f42c1',
    image: 'https://i.pinimg.com/1200x/76/09/00/760900f57e9b3e207573e1d0b801f780.jpg',
  },
  2: {
    bgColor: '#ffe5ec',
    textColor: '#d63384',
    image: 'https://i.pinimg.com/736x/90/06/c0/9006c056f59a2fbd4cc971ee6046e510.jpg',
  },
  3: {
    bgColor: '#3090d4ff',
    textColor: '#0d6efd',
    image: 'https://i.pinimg.com/736x/32/2c/ea/322cea369c9bcb43b506e7b6b0349cf8.jpg',
  },
  4: {
    bgColor: '#e0f7fa',
    textColor: '#00796b',
    image: 'https://i.pinimg.com/1200x/8b/07/16/8b07167f8eec6e187f32153afce6884c.jpg',
  },
  5: {
    bgColor: '#fbe9e7',
    textColor: '#e53935',
    image: 'https://i.pinimg.com/1200x/11/16/9e/11169ee4b86fa6d58790e9eca1956928.jpg',
  },
  6: {
    bgColor: '#fff3cd',
    textColor: '#ff9800',
    image: 'https://i.pinimg.com/736x/fd/f9/7f/fdf97fabdb15d414f42262c6d37639b2.jpg',
  },
  7: {
    bgColor: '#fce4ec',
    textColor: '#c2185b',
    image: 'https://i.pinimg.com/736x/38/a5/c2/38a5c2b075ba22b016eaecd4166139fb.jpg',
  },
  8: {
    bgColor: '#e8f5e9',
    textColor: '#388e3c',
    image: 'https://i.pinimg.com/1200x/c4/46/f9/c446f907b4cfba69d71bb73614081f88.jpg',
  },
};

export default function CategoryBooksPage() {
  const { id } = useParams();
  const [books, setBooks] = useState([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const category = categoryNames[id];
    axios
      .get(`http://localhost:3000/api/books/category/${category}`)
      .then((res) => setBooks(res.data.data))
      .catch((err) => console.error("Error loading books:", err));
  }, [id]);

  const handleAddToCart = async (book) => {
    try {
      await dispatch(addToCartAction({ ...book, quantity: 1 })).unwrap();
      alert('Product added to cart');
      dispatch(resetCartStatus());
    } catch (error) {
      console.error("Failed to add to cart:", error);
      alert("Failed to add product to cart. Please try again.");
    }
  };

  const handleViewDetail = (bookId) => {
    navigate(`/product/${bookId}`);
  };

  const currentStyle = categoryStyles[id] || {
    bgColor: '#f8f9fa',
    textColor: '#343a40',
    image: '/images/banners/default.jpg',
  };

  return (
    <div className="container py-4">
      {/* Cute category banner */}
      <div
        className="mb-4 rounded p-4 d-flex align-items-center"
        style={{
          backgroundColor: currentStyle.bgColor,
          backgroundImage: `url(${currentStyle.image})`,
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
          <h2 className="mb-1">Books in {categoryNames[id] || 'Category'}</h2>
          <p className="mb-0">
            Browse the best titles in the {categoryNames[id]?.toLowerCase() || 'selected'} category.
          </p>
        </div>
      </div>

      {books.length === 0 ? (
        <p>No books found in this category.</p>
      ) : (
        <div className="row p-0 m-0 my-3">
          {books.map((book) => (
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
                      <span className="fw-bold">${parseFloat(book.price || 0).toFixed(2)}</span>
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
      )}
    </div>
  );
}
