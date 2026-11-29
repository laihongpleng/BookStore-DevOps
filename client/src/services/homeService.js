import { api } from "./index"
export const fetchProducts = async () => {
    try{
        const response = await api.get('/books');
        return response.data;
    }catch(e){
        console.error(e)
    }
}
export const fetchProductsByCategory = async (category) => {
    try {
        const response = await api.get(`/books/category/${category}`);
        return response.data;
    } catch (e) {
        console.error(e);
    }
};
