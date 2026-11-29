import Category from "../components/reusable-component/Category";
import ProductList from "../components/ProductList";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useEffect } from "react";
// import { getCategoryAction, getProductAction } from "../stores/homeStore";
import {  getProductAction } from "../stores/homeStore";
import Slider from "../components/Slider";
import NewBooksSwiper from "../components/NewBooksSwiper";

// import ProductList from "../components/Productlist";

const Home = () => {

    const dispatch = useDispatch(); 
    /*
       1.we used useDispatch for calling action creator
       2.we used useSelector for calling state
       3.we used useEffect for calling api
    */
    const products = useSelector((a) => {
        return a.homedata.products
    });

    const categories = useSelector((state) => {
        return state.homedata.categories
    });

    useEffect(() => {

        // dispatch(getCategoryAction());
        dispatch(getProductAction());
        
    },[dispatch])

    return (
        <>
            <Slider/>
            {/* <Bestseller addToCart={addToCart} /> */}
            <NewBooksSwiper /> 
            <div className=" container my-5 p-0">
                {/* <Category data={categories}/>     */}
                <ProductList data={products} />
            </div>
          <div className="container py-4">
  <div className="row text-center">
    {[
      {
        img: "https://i.pinimg.com/736x/1a/0e/cc/1a0eccc748fc33d0f7d23e1aad4b00e4.jpg",
        desc: "Father's Day: Surprise Dad with a captivating read this Father’s Day. Explore our curated selection made just for him!",
        link: "RomancePromotionPage",
        alt: "Image 1",
      },
      {
        img: "https://i.pinimg.com/736x/12/42/4f/12424fbdf52d437dc30675dfc2e04096.jpg",
        desc: "Mother's Day: Give Mom the gift of a great story this Mother’s Day — find perfect books that show your love and appreciation.",
        link: "RomancePromotionPage",
        alt: "Image 2",
      },
      {
        img: "https://i.pinimg.com/736x/a4/a0/91/a4a0910450c7db8b87f88faedd542283.jpg",
        desc: "World Book Day: Celebrate World Book Day with us! Enjoy special discounts on all your favorite titles and dive into new adventures.",
        link: "RomancePromotionPage",
        alt: "Image 3",
      },
    ].map(({ img, desc, link, alt }, i) => (
      <div
        key={i}
        className="col-12 col-md-6 col-lg-4"
        style={{ minWidth: 0 }}
      >
        <div
          className="card p-2 d-flex flex-row align-items-center gap-3"
          style={{ maxWidth: "100%", overflow: "hidden" }}
        >
          <img
            src={img}
            alt={alt}
            style={{
              width: "70px",
              height: "70px",
              objectFit: "cover",
              borderRadius: "8px",
              flexShrink: 0,
            }}
          />
          <div
            className="text-start"
            style={{ fontSize: "0.9rem", flexShrink: 1 }}
          >
            <p>{desc}</p>
            <a href={link} className="btn btn-primary btn-sm">
              detail
            </a>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>

        </>
    );
}

export default Home;

