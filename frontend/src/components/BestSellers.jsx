import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import cartService from "../services/cartService";
import { useAuth } from "../context/AuthContext";
import { getCoverUrl } from "../utils/imageHelper";
import { BOOK_CATEGORIES } from "../utils/categories";
import "./BestSellers.css";

export default function BestSellers() {
  const [activeCategory, setActiveCategory] = useState(BOOK_CATEGORIES[0]);
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBestSellers = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/books?category=${activeCategory}&sort=rating&limit=4`);
        const fetchedBooks = res.data.books || res.data;
        setBooks(fetchedBooks);
        if (fetchedBooks.length > 0) {
          setSelectedBook(fetchedBooks[0]);
        } else {
          setSelectedBook(null);
        }
      } catch (error) {
        console.error("Failed to fetch best sellers", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBestSellers();
  }, [activeCategory]);

  const handleAddToCart = async (bookId) => {
    if (!user) {
      alert("Bạn cần đăng nhập để thực hiện chức năng này!");
      navigate("/login");
      return;
    }
    try {
      await cartService.addToCart(bookId, 1, 'buy');
      alert("Đã thêm vào giỏ (Mua) thành công!");
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi thêm vào giỏ.");
    }
  };

  const handleBookClick = (book) => {
    setSelectedBook(book);
  };

  return (
    <div className="best-sellers-section">
      <div className="best-sellers-header">
        <h2 className="section-title">
          <span style={{ color: "var(--danger-color)", marginRight: "8px" }}>🔥</span>
          Best Sellers
        </h2>
      </div>

      <div className="best-sellers-tabs">
        {BOOK_CATEGORIES.slice(0, 8).map(category => (
          <button
            key={category}
            className={`tab-btn ${activeCategory === category ? "active" : ""}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="best-sellers-content">
        <div className="best-sellers-list">
          {loading ? (
            <p>Đang tải...</p>
          ) : books.length === 0 ? (
            <p>Không có sách nào trong danh mục này.</p>
          ) : (
            books.map((book, index) => (
              <div
                key={book._id}
                className={`bs-list-item ${selectedBook?._id === book._id ? "active" : ""}`}
                onMouseEnter={() => handleBookClick(book)}
                onClick={() => handleBookClick(book)}
              >
                <div className="bs-rank" style={{ color: index === 0 ? '#ff3b30' : index === 1 ? '#ff9500' : index === 2 ? '#ffcc00' : '#ccc' }}>
                  {index + 1}
                </div>
                <div className="bs-list-info">
                  <img src={getCoverUrl(book.coverImage)} alt={book.title} className="bs-list-cover" />
                  <div className="bs-list-text">
                    <h4>{book.title}</h4>
                    <p>
                      {book.averageRating > 0 && <span style={{ color: '#ffcc00', marginRight: 4 }}>★ {book.averageRating.toFixed(1)}</span>}
                      Đã bán: {book.flashSaleSold || Math.floor(Math.random() * 100) + 10}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="best-sellers-detail">
          {selectedBook ? (
            <div className="bs-detail-card">
              <div className="bs-detail-top">
                <div className="bs-detail-image">
                  <img src={getCoverUrl(selectedBook.coverImage)} alt={selectedBook.title} />
                </div>
                <div className="bs-detail-info">
                  <h3 className="bs-detail-title">{selectedBook.title}</h3>
                  <div className="bs-detail-meta">
                    <p><span>Tác giả:</span> {selectedBook.author}</p>
                    <p><span>NXB:</span> {selectedBook.publisher || "Đang cập nhật"}</p>
                  </div>
                  
                  <div className="bs-detail-price-box">
                    {selectedBook.discountPercent > 0 ? (
                      <>
                        <span className="price-new">
                          {(selectedBook.price * (1 - selectedBook.discountPercent / 100)).toLocaleString("vi-VN")} đ
                        </span>
                        <span className="price-old">
                          {selectedBook.price.toLocaleString("vi-VN")} đ
                        </span>
                        <span className="price-discount">-{selectedBook.discountPercent}%</span>
                      </>
                    ) : (
                      <span className="price-new">
                        {selectedBook.price > 0 ? `${selectedBook.price.toLocaleString("vi-VN")} đ` : "Miễn phí"}
                      </span>
                    )}
                  </div>

                  <button 
                    className="bs-add-cart-btn"
                    onClick={() => handleAddToCart(selectedBook._id)}
                  >
                    🛒 Thêm vào giỏ hàng
                  </button>
                </div>
              </div>
              
              <div className="bs-detail-bottom">
                <h4>Mô tả sản phẩm</h4>
                <p className="bs-detail-desc">
                  {selectedBook.description || "Chưa có mô tả cho sách này."}
                </p>
              </div>
            </div>
          ) : (
            <div className="bs-detail-empty">
              <p>Chọn một sách để xem chi tiết</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
