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
import Cart from "./pages/Cart";
import ReturnList from "./pages/ReturnList";
import AdminReturn from "./pages/AdminReturn";
import AdminFlashSale from "./pages/AdminFlashSale";
import FloatingChatbot from "./components/FloatingChatbot";
import AppLayout from "./components/AppLayout";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/books" element={<AppLayout><Books /></AppLayout>} />
          <Route path="/swaps" element={<AppLayout><SwapHub /></AppLayout>} />
          
          <Route path="/books/add" element={<AppLayout><ProtectedRoute><AddBook /></ProtectedRoute></AppLayout>} />
          <Route path="/borrows" element={<AppLayout><ProtectedRoute><Borrows /></ProtectedRoute></AppLayout>} />
          <Route path="/statistics" element={<AppLayout><ProtectedRoute><Statistics /></ProtectedRoute></AppLayout>} />
          <Route path="/books/edit/:id" element={<AppLayout><ProtectedRoute><EditBook /></ProtectedRoute></AppLayout>} />
          <Route path="/books/:id" element={<AppLayout><BookDetail /></AppLayout>} />
          <Route path="/members" element={<AppLayout><ProtectedRoute><Members /></ProtectedRoute></AppLayout>} />
          <Route path="/reservations" element={<AppLayout><ProtectedRoute><Reservations /></ProtectedRoute></AppLayout>} />
          <Route path="/support" element={<AppLayout><ProtectedRoute><Support /></ProtectedRoute></AppLayout>} />
          <Route path="/profile" element={<AppLayout><ProtectedRoute><Profile /></ProtectedRoute></AppLayout>} />
          <Route path="/orders" element={<AppLayout><ProtectedRoute><Orders /></ProtectedRoute></AppLayout>} />
          <Route path="/cart" element={<AppLayout><ProtectedRoute><Cart /></ProtectedRoute></AppLayout>} />
          <Route path="/returns" element={<AppLayout><ProtectedRoute><ReturnList /></ProtectedRoute></AppLayout>} />
          <Route path="/admin/returns" element={<AppLayout><ProtectedRoute><AdminReturn /></ProtectedRoute></AppLayout>} />
          <Route path="/my-swaps" element={<AppLayout><ProtectedRoute><MySwaps /></ProtectedRoute></AppLayout>} />
          <Route path="/admin/swaps" element={<AppLayout><ProtectedRoute><SwapAdmin /></ProtectedRoute></AppLayout>} />
          <Route path="/admin/flash-sale" element={<AppLayout><ProtectedRoute><AdminFlashSale /></ProtectedRoute></AppLayout>} />
          
          <Route path="*" element={<Navigate to="/books" replace />} />
        </Routes>
        <FloatingChatbot />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
