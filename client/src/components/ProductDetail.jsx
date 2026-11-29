import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';

import { useDispatch, useSelector } from 'react-redux';
import { addToCartAction, resetCartStatus } from '../stores/cartStore';

export default function ProductDetail() {
  const { id } = useParams(); // Get ID from URL
  const [product, setProduct] = useState(null);

  const dispatch = useDispatch();
  // const status = useSelector((state) => state.cartStore.status);
  const status = useSelector((state) => state.cartStore?.status || '');


 useEffect(() => {
  axios.get(`http://localhost:3000/api/books/${id}`)
    .then(res => {
      console.log('Fetched product:', res.data); // for debugging
      setProduct(res.data.data); // ✅ this accesses the actual book object
    })
    .catch(err => console.error('Error loading product:', err));
}, [id]);


  useEffect(() => {
    if (status === 'success') {
      alert('Product added to cart');
      dispatch(resetCartStatus());
    }
  }, [status, dispatch]);

  const handleAddToCart = () => {
  dispatch(addToCartAction({
    id: product.id,
    title: product.title,
    price: product.price,
    image: product.coverImage,
    author: product.author?.name || 'Unknown Author',
    quantity: 1
  }));
};


  if (!product) return <div className="p-5 text-center">Loading...</div>;

  return (
    <div className="container my-5">
      <div className="row">
        <div className="col-md-5 d-flex justify-content-center align-items-center">
          <img
            src={product.coverImage}
            alt={product.title}
            className="img-fluid"
            style={{ maxHeight: '550px', objectFit: 'contain' }}
          />
        </div>
        <div className="col-md-7">
          <h1 className="mb-3">{product.title}</h1>
          <p className="text-muted">By {product.author?.name}</p>
          <p>
            <strong>release:</strong> {product.publishedDate || 'No description available.'}
          </p>
          <p>
            <strong>Genre:</strong> {product.category || 'No description available.'}
          </p>
          <p>
            <strong>ISBN:</strong> {product.isbn || 'No description available.'}
          </p>
          <p>
            <strong>Description:</strong> {product.description || 'No description available.'}
          </p>
          
          <p>
            <strong>Price:</strong>{" "}
            <span className="text-decoration-line-through text-danger me-2">
              ${parseFloat(product.originalPrice || product.price * 1.2).toFixed(2)}
            </span>
            <span className="fw-bold text-success">
              ${parseFloat(product.price).toFixed(2)}
            </span>
          </p>

          <div className="d-flex gap-3 mt-3">
            
            <button
              onClick={handleAddToCart}
              className="btn btn-danger rounded-pill"
              style={{ fontSize: '0.99rem' }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}