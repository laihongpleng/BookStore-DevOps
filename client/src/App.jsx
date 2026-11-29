import { BrowserRouter, Route, Routes } from "react-router";
import Home from "./pages/Home";
import Master from "./layout/Master";
import Aboutus from "./pages/Aboutus";
import RomancePromotionPage from "./pages/RomancePromotionPage.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Cart from "./pages/Cart.jsx";
import ProductDetail from "./components/ProductDetail.jsx";
import CategoryBooksPage from "./pages/CategoryBooksPage.jsx";
import Profile from "./components/Profile.jsx";
import SearchBooks from "./components/SearchBooks.jsx";
import NewBooks from "./pages/Newbook.jsx";
import Checkout from "./pages/Checkout.jsx";
import NewBooksSwiper from "./components/NewBooksSwiper.jsx";
import ThankYou from "./pages/ThankYou.jsx";


const App = () => {
   return (
      <div>
          
          <BrowserRouter>

              <Routes>

                  <Route path="/" element={<Master/>}>


                       <Route index element={<Home/>}/>
                       <Route path="Cart" element={<Cart />} />
                       <Route path="/search" element={<SearchBooks />} />
                       <Route path="NewBooksSwiper"element={<NewBooksSwiper />} />
                       <Route path="Profile" element={<Profile />} />
                       <Route path="/Newbook" element={<NewBooks />} />
                       <Route path="/Checkout" element={<Checkout/>} />
                       <Route path="Login" element={<Login />} />
                       <Route path="Register" element={<Register />} />
                       <Route path="/Aboutus" element={<Aboutus/>}/>
                       <Route path="/RomancePromotionPage" element={<RomancePromotionPage/>}/>
                       <Route path="/RomancePromotionPage" element={<RomancePromotionPage/>}/>
                       <Route path="/product/:id" element={<ProductDetail/>}/>
                        <Route path="/category/:id" element={<CategoryBooksPage />} />
                        <Route path="/Thankyou" element={<ThankYou />} />


                  </Route> 
              </Routes>

          </BrowserRouter>

          


      </div>
   )
} 

export default App;