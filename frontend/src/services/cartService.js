import api from "./api";

const getCart = async () => {
  const response = await api.get("/cart");
  return response.data;
};

const addToCart = async (bookId, quantity = 1) => {
  const response = await api.post("/cart/add", { bookId, quantity });
  return response.data;
};

const removeFromCart = async (bookId) => {
  const response = await api.delete(`/cart/remove/${bookId}`);
  return response.data;
};

const confirmBorrow = async (borrowData) => {
  const response = await api.post("/borrows/confirm", borrowData);
  return response.data;
};

const cartService = {
  getCart,
  addToCart,
  removeFromCart,
  confirmBorrow
};

export default cartService;
