
import { Link } from "react-router-dom";
import { useContext } from "react";
import { useSelector } from "react-redux";
import logo from "../assets/logo_bookstore.jpg";
import { AuthContext } from "../contexts/AuthContext";

const Header = () => {
  const { user } = useContext(AuthContext);

  const cartCount = useSelector((state) =>
    (state.carts?.cartItems || []).reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    )
  );

  return (
    <nav
      className="navbar sticky-top px-3 py-3 shadow-sm"
      style={{ backgroundColor: "white" }}
    >
      <div className="container-fluid d-flex align-items-center justify-content-between">

        <Link className="navbar-brand d-flex align-items-center me-3" to="/">
          <img
            src={logo}
            alt="Logo"
            width="35"
            height="35"
            className="me-2"
          />

          <span className="fw-bold">
            BookishCloud<sup style={{ fontSize: "0.6em" }}>&trade;</sup>
          </span>
        </Link>

        <div className="d-none d-lg-flex align-items-center gap-4">
          <Link
            className="nav-link fw-semibold text-dark"
            to="/"
          >
            Home
          </Link>

          <div className="dropdown">
            <button
              className="nav-link dropdown-toggle fw-semibold text-dark"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              Categories
            </button>

            <ul className="dropdown-menu">
              <li>
                <Link className="dropdown-item" to="/category/1">
                  Fantasy
                </Link>
              </li>

              <li>
                <Link className="dropdown-item" to="/category/2">
                  Romance
                </Link>
              </li>

              <li>
                <Link className="dropdown-item" to="/category/3">
                  Mystery, Thrillers & Crime
                </Link>
              </li>

              <li>
                <Link className="dropdown-item" to="/category/4">
                  Science Fiction
                </Link>
              </li>
            </ul>
          </div>

          <Link
            className="nav-link fw-semibold text-dark"
            to="/Aboutus"
          >
            About Us
          </Link>
        </div>

        <div className="d-flex align-items-center gap-3">

          <Link
            className="text-dark position-relative fs-5"
            title="Cart"
            to="/cart"
            style={{ textDecoration: "none" }}
          >
            <i className="fas fa-shopping-cart"></i>

            {cartCount > 0 && (
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger text-white"
                style={{
                  fontSize: "10px",
                  minWidth: "18px",
                  height: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <Link
              className="text-dark fs-5"
              title="Profile"
              to="/profile"
            >
              <i className="fas fa-user"></i>
            </Link>
          ) : (
            <Link
              className="text-dark fs-5"
              title="Login"
              to="/login"
            >
              <i className="fas fa-user"></i>
            </Link>
          )}

        </div>
      </div>
    </nav>
  );
};

export default Header;
