import { Link } from "react-router-dom";
const Navbar = () => {
  return (
    <nav
      className="navbar navbar-expand-md sticky-top"
      style={{ top: "55px", backgroundColor: "#E6E6FA" }}
    >
      <div className="container-fluid">
        <Link className="navbar-brand fw d-lg-none d-md-none" to="/">BookishCloud<sup style={{ fontSize: '0.6em' }}>&trade;</sup>
        
            {/* <img
               src={namelogo1}
                alt="Logo"
                width="95"
                height="28"
                style={{ borderRadius: "10px" }}
                className="d-inline-block align-text-top me-2"
            /> */}
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarScroll"
          aria-controls="navbarScroll"
          aria-expanded="false"
          aria-label="Toggle navigation"
          
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-start" id="navbarScroll">
          <ul
            className="navbar-nav my-2 my-lg-0 navbar-nav-scroll mx-auto"
            style={{ "--bs-scroll-height": "100px" }}
          >
            <li className="nav-item me-3">
              <Link className="nav-link active" to="/">Home</Link>
            </li>
            <li className="nav-item me-3">
              <Link className="nav-link" to="/NewBook">New Book</Link>
            </li>
            <li className="nav-item dropdown me-3">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Categories
              </a>
              <ul className="dropdown-menu">
  <li><Link className="dropdown-item" to="/category/1">Fantasy</Link></li>
  <li><Link className="dropdown-item" to="/category/2">Romance</Link></li>
  <li><Link className="dropdown-item" to="/category/3">Mystery, Thrillers & Crime</Link></li>
  <li><Link className="dropdown-item" to="/category/4">Science Fiction</Link></li>
  <li><Link className="dropdown-item" to="/category/5">Horror</Link></li>
  <li><Link className="dropdown-item" to="/category/6">Comics & Graphic Novels</Link></li>
  <li><Link className="dropdown-item" to="/category/7">Manga</Link></li>
  <li><Link className="dropdown-item" to="/category/8">Kids</Link></li>
</ul>
            </li>
            <li className="nav-item me-3">
              <Link className="nav-link" to="/RomancePromotionPage">Special Offers</Link>
            </li>
            <li className="nav-item me-3">
              <Link className="nav-link" to="/Aboutus">About Us</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
