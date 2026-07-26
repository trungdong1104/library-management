import api from "./api";

const getCart = async () => {
  const response = await api.get("/cart");
  return response.data;
};

const addToCart = async (bookId, quantity = 1, action = 'borrow') => {
  const response = await api.post("/cart/add", { bookId, quantity, action });
  return response.data;
};

const removeFromCart = async (bookId) => {
  const response = await api.delete(`/cart/remove/${bookId}`);
  return response.data;
};

const checkoutCart = async (checkoutData) => {
  const response = await api.post("/cart/checkout", checkoutData);
  return response.data;
};

const cartService = {
  getCart,
  addToCart,
  removeFromCart,
  checkoutCart
};

export default cartService;
