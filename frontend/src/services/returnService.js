import api from "./api";

const createReturnRequest = async (data) => {
  const response = await api.post("/return/request", data);
  return response.data;
};

const getUserReturns = async () => {
  const response = await api.get("/return/user");
  return response.data;
};

const getAdminReturns = async () => {
  const response = await api.get("/return/admin");
  return response.data;
};

const approveReturn = async (id) => {
  const response = await api.put(`/return/approve/${id}`);
  return response.data;
};

const shipReturn = async (id) => {
  const response = await api.put(`/return/ship/${id}`);
  return response.data;
};

const completeReturn = async (id) => {
  const response = await api.put(`/return/complete/${id}`);
  return response.data;
};

const updatePaymentStatus = async (id) => {
  const response = await api.put(`/return/payment/${id}`);
  return response.data;
};

const returnService = {
  createReturnRequest,
  getUserReturns,
  getAdminReturns,
  approveReturn,
  shipReturn,
  completeReturn,
  updatePaymentStatus,
};

export default returnService;
