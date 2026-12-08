
import { BrowserRouter, Route, Routes } from "react-router";

// Customer pages
import Home from "./pages/Home";
import Master from "./layout/Master";
import Aboutus from "./pages/Aboutus";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Cart from "./pages/Cart.jsx";
import ProductDetail from "./components/ProductDetail.jsx";
import CategoryBooksPage from "./pages/CategoryBooksPage.jsx";
import Profile from "./components/Profile.jsx";
import Checkout from "./pages/Checkout.jsx";
import NewBooksSwiper from "./components/NewBooksSwiper.jsx";
import ThankYou from "./pages/ThankYou.jsx";

// Login selection page
import ChooseLogin from "./pages/ChooseLogin.jsx";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import BooksManagement from "./pages/admin/BooksManagement";

// Admin components
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./components/AdminLayout";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* CUSTOMER WEBSITE */}
        <Route path="/" element={<Master />}>
          <Route index element={<Home />} />
          <Route path="Cart" element={<Cart />} />
          <Route path="NewBooksSwiper" element={<NewBooksSwiper />} />
          <Route path="Profile" element={<Profile />} />
          <Route path="Checkout" element={<Checkout />} />

          {/* Original customer login form */}
          <Route path="customer/login" element={<Login />} />

          <Route path="Register" element={<Register />} />
          <Route path="Aboutus" element={<Aboutus />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="category/:id" element={<CategoryBooksPage />} />
          <Route path="Thankyou" element={<ThankYou />} />
        </Route>

        {/* MAIN LOGIN: CHOOSE CUSTOMER OR ADMIN */}
        <Route path="/login" element={<ChooseLogin />} />

        {/* ADMIN LOGIN */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* PROTECTED ADMIN PAGES */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/books"
              element={<BooksManagement />}
            />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
};

export default App;
