import Category from "../components/reusable-component/Category";
import ProductList from "../components/ProductList";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import {  getProductAction } from "../stores/homeStore";
import Slider from "../components/Slider";
import NewBooksSwiper from "../components/NewBooksSwiper";

const Home = () => {

    const dispatch = useDispatch(); 

    const products = useSelector((a) => {
        return a.homedata.products
    });

    // const categories = useSelector((state) => {
    //     return state.homedata.categories
    // });

    useEffect(() => {

        dispatch(getProductAction());
        
    },[dispatch])

    return (
        <>
            <Slider/>
      
            <NewBooksSwiper /> 
            <div className=" container my-5 p-0">
               
                <ProductList data={products} />
            </div>
          <div className="container py-4">
</div>
        </>
    );
}

export default Home;

