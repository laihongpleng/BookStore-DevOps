import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCartAction, resetCartStatus } from '../stores/cartStore';

const ProductList = ({ data }) => {
  const dispatch = useDispatch();
  const status = useSelector((state) => state.carts.status);
  const navigate = useNavigate();

  useEffect(() => {
    if (status === 'success') {
      // alert('Product added to cart');
      dispatch(resetCartStatus());
    }
  }, [status]);

  const handleAddToCart = (product) => {
    dispatch(addToCartAction(product));
  };

  const handleViewDetail = (id) => {
    navigate(`/product/${id}`);
  };

  return (
    <div className="row p-0 m-0 my-3">
      {Array.isArray(data) && data.map((item, index) => {
        const authorText = typeof item.author.name === 'string' ? item.author.name : 'Author Name';
        const titleText = typeof item.title === 'string' ? item.title : 'Default Name';
        const price = parseFloat(item.price || 0);
        const originalPrice = parseFloat(item.originalPrice || price * 1.2);

        return (
          <div className="col-lg-2 col-md-3 col-sm-4 mb-3" key={index}>
            <div className="card h-100">
              <img
                src={item.coverImage || null}
                alt={titleText}
                style={{
                  width: '100%',
                  height: '250px',
                  objectFit: 'contain',
                  borderRadius: '0.25rem 0.25rem 0 0',
                  transition: 'transform 0.3s ease'
                }}
                className="card-img-top"
                onClick={() => handleViewDetail(item.id)}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(0.9)'}
              />

              <div className="card-body d-flex flex-column">
                {/* Author and Title */}
                <p className="card-text text-muted mb-1">
                  <small>{authorText}</small>
                </p>
                <h6 className="card-title">{titleText}</h6>

                {/* Price */}
                <div className="mt-auto flex-column justify-content-center">
                  <p className="card-text mb-0">
                    <span className="text-decoration-line-through text-danger me-2">
                      ${originalPrice.toFixed(2)}
                    </span>
                    <span className="fw-bold">${price.toFixed(2)}</span>
                  </p>
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="btn btn-danger w-70 mt-2 rounded-pill"
                    style={{ fontSize: '0.7rem' }}
                  >
                    ADD TO CART
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProductList;


