import { get } from "./service.js";

export const getProducts = () => {
  return get("/products");
};

export const getProductById = (id) => {
  return get(`/products/${id}`);
};

export const getCategories = () => {
  return get("/products/categories");
};

export const getProductsByCategory = (category) => {
  return get(`/products/category/${category}`);
};
