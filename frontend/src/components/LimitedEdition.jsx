import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import cartService from "../services/cartService";
import { useAuth } from "../context/AuthContext";
import { getCoverUrl } from "../utils/imageHelper";
import "./LimitedEdition.css";

export default function LimitedEdition() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchLimitedBooks = async () => {
      setLoading(true);
      try {
        // Lấy sách có giá cao hoặc một số sách mặc định để làm ấn bản giới hạn
        const res = await api.get(`/books?sort=price_desc&limit=8`);
        const fetchedBooks = res.data.books || res.data;
        // Nếu không có API sắp xếp theo giá, ta cứ lấy đại 8 cuốn
        setBooks(fetchedBooks);
      } catch (error) {
        console.error("Failed to fetch limited edition books", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLimitedBooks();
  }, []);

  const handleAddToCart = async (bookId) => {
    if (!user) {
      alert("Bạn cần đăng nhập để thực hiện chức năng này!");
      navigate("/login");
      return;
    }
    try {
      await cartService.addToCart(bookId, 1, 'buy');
      alert("Đã thêm vào giỏ thành công!");
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi thêm vào giỏ.");
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      if (direction === 'left') {
        current.scrollBy({ left: -300, behavior: 'smooth' });
      } else {
        current.scrollBy({ left: 300, behavior: 'smooth' });
      }
    }
  };

  if (loading || books.length === 0) return null;

  return (
    <div className="limited-edition-section">
      <div className="le-header">
        <div className="le-title-container">
          <div className="le-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 3h12l4 6-10 12L2 9l4-6z"></path>
              <path d="M2 9h20"></path>
              <path d="M12 21V9"></path>
              <path d="M6 3l6 6"></path>
              <path d="M18 3l-6 6"></path>
            </svg>
          </div>
          <div>
            <div className="le-title-row">
              <h2 className="le-title">Ấn bản giới hạn</h2>
              <span className="le-badge">PHIÊN BẢN SƯU TẦM</span>
            </div>
            <p className="le-subtitle">Những ấn bản được phát hành với số lượng giới hạn, dành cho người yêu sách và nhà sưu tầm.</p>
          </div>
        </div>
        <button className="le-view-all" onClick={() => navigate('/books')}>
          Xem thêm &gt;
        </button>
      </div>

      <div className="le-carousel-container">
        <button className="le-scroll-btn left" onClick={() => scroll('left')}>&lt;</button>
        <div className="le-carousel" ref={scrollRef}>
          {books.map((book) => (
            <div key={book._id} className="le-card" onClick={() => navigate(`/books/${book._id}`)}>
              <div className="le-image-wrapper">
                <img src={getCoverUrl(book.coverImage)} alt={book.title} className="le-image" />
                <div className="le-tag-top-right">
                  <span className="le-tag-docquyen">ĐỘC QUYỀN</span>
                </div>
                <div className="le-tag-bottom-right">
                  LIMITED EDITION
                </div>
              </div>
              <div className="le-info">
                <h3 className="le-book-title">{book.title}</h3>
                
                <div className="le-meta-row">
                  <span className="le-meta-icon" style={{color: '#d4af37'}}>💎</span>
                  <span className="le-meta-text">Phát hành giới hạn {Math.floor(Math.random() * 500) + 100} bản</span>
                </div>
                <div className="le-meta-row">
                  <span className="le-meta-icon" style={{color: '#ff9900'}}>⚡</span>
                  <span className="le-meta-text">Sẵn sàng giao ngay</span>
                </div>
                
                <div className="le-price-row">
                  <span className="le-price">
                    {(book.price || 2500000).toLocaleString('vi-VN')} đ
                  </span>
                  <button 
                    className="le-cart-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(book._id);
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1"></circle>
                      <circle cx="20" cy="21" r="1"></circle>
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button className="le-scroll-btn right" onClick={() => scroll('right')}>&gt;</button>
      </div>
    </div>
  );
}
