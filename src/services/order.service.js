import { get, post } from "./service.js";

export const getOrders = () => {
  return get("/orders");
};

export const createOrder = (data) => {
  return post("/orders", data);
};
