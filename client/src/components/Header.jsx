import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { useSelector } from "react-redux";
import logo from "../assets/logo_bookstore.jpg";
import { AuthContext } from "../contexts/AuthContext";

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Only return primitive value (cart count) to avoid rerenders
  const cartCount = useSelector((state) =>
    (state.carts?.cartItems || []).reduce(
      (sum, item) => sum + (item.quantity || 1),
      0
    )
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <nav
      className="navbar sticky-top navbar-expand-lg px-3 py-2 shadow-sm"
      style={{ backgroundColor: "white", top: "0px" }}
    >
      <div className="container-fluid align-items-center justify-content-between w-100">
        {/* Logo */}
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img
            src={logo}
            alt="Logo"
            width="30"
            height="30"
            className="d-inline-block align-text-top me-2"
          />
          <span className="fw-bold d-none d-md-inline">
            BookishCloud<sup style={{ fontSize: "0.6em" }}>&trade;</sup>
          </span>
        </Link>

        {/* Search Bar */}
        <form
          className="d-flex mx-2 flex-grow-1"
          style={{ maxWidth: "300px", minWidth: "100px", height: "30px" }}
          role="search"
          onSubmit={handleSearch}
        >
          <div className="input-group w-100 h-100">
            <input
              className="form-control rounded-start-pill h-100"
              type="search"
              placeholder="Search"
              aria-label="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                fontSize: "0.555rem",
                boxShadow: "0 0 0 0.08rem rgba(13,110,253,.25)",
              }}
            />
            <button
              className="btn btn-outline-secondary rounded-end-pill h-100 d-flex align-items-center justify-content-center"
              type="submit"
            >
              <i className="fas fa-search"></i>
            </button>
          </div>
        </form>

        {/* Right-side icons */}
        <div className="d-flex align-items-center gap-3">
          {/* Cart */}
          <Link
            className="text-dark position-relative fs-5"
            title="Cart"
            to="/cart"
          >
            <i className="fas fa-shopping-cart"></i>
            {cartCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill  ">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile or Login */}
          {user ? (
            <Link className="text-dark fs-5" title="Profile" to="/profile">
              <i className="fas fa-user"></i>
            </Link>
          ) : (
            <Link className="text-dark fs-5" title="Login" to="/login">
              <i className="fas fa-user"></i>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;
