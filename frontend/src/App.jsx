import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./styles.css";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Books";
import AddBook from "./pages/AddBook";
import Borrows from "./pages/Borrows";
import Statistics from "./pages/Statistics";
import EditBook from "./pages/EditBook";
import BookDetail from "./pages/BookDetail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Members from "./pages/Members";
import Reservations from "./pages/Reservations";
import Support from "./pages/Support";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";
import SwapHub from "./pages/SwapHub";
import MySwaps from "./pages/MySwaps";
import SwapAdmin from "./pages/SwapAdmin";
import FloatingChatbot from "./components/FloatingChatbot";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/books"
            element={
              <ProtectedRoute>
                <Books />
              </ProtectedRoute>
            }
          />
          <Route
            path="/books/add"
            element={
              <ProtectedRoute>
                <AddBook />
              </ProtectedRoute>
            }
          />
          <Route
            path="/borrows"
            element={
              <ProtectedRoute>
                <Borrows />
              </ProtectedRoute>
            }
          />
          <Route path="/statistics" element={<ProtectedRoute><Statistics /></ProtectedRoute>} />
          <Route path="/books/edit/:id" element={<ProtectedRoute><EditBook /></ProtectedRoute>} />
          <Route path="/books/:id" element={<ProtectedRoute><BookDetail /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute><Members /></ProtectedRoute>} />
          <Route path="/reservations" element={<ProtectedRoute><Reservations /></ProtectedRoute>} />
          <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/swaps" element={<ProtectedRoute><SwapHub /></ProtectedRoute>} />
          <Route path="/my-swaps" element={<ProtectedRoute><MySwaps /></ProtectedRoute>} />
          <Route path="/admin/swaps" element={<ProtectedRoute><SwapAdmin /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/books" replace />} />
        </Routes>
        <FloatingChatbot />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
