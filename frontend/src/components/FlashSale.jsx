import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getCoverUrl } from "../utils/imageHelper";

export default function FlashSale() {
  const [books, setBooks] = useState([]);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch flash sale books
    api.get("/books?isFlashSale=true&limit=10").then((res) => {
      setBooks(res.data.books || res.data || []);
    }).catch(err => console.error("Error fetching flash sale books:", err));

    // Timer logic: count down to midnight
    const calculateTimeLeft = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
      const difference = midnight - now;

      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  if (books.length === 0) return null;

  return (
    <div className="flash-sale-container">
      <div className="flash-sale-header">
        <div className="flash-sale-title-wrap">
          <span className="flash-sale-title">FLA<span style={{ color: "#ffeb3b" }}>⚡</span>H SALE</span>
          <span className="flash-sale-ends">Kết thúc trong</span>
          <div className="flash-sale-timer">
            <span className="time-box">{String(timeLeft.hours).padStart(2, '0')}</span>
            <span className="time-colon">:</span>
            <span className="time-box">{String(timeLeft.minutes).padStart(2, '0')}</span>
            <span className="time-colon">:</span>
            <span className="time-box">{String(timeLeft.seconds).padStart(2, '0')}</span>
          </div>
        </div>
        <button className="flash-sale-view-all" onClick={() => navigate('/books')}>Xem tất cả ›</button>
      </div>

      <div className="flash-sale-list-wrapper">
        <div className="flash-sale-list">
          {books.map(book => {
            const originalPrice = book.price || 0;
            const discountedPrice = originalPrice * (1 - (book.discountPercent || 0) / 100);
            
            // Generate a fake sold percentage if flashSaleSold > totalCopies, but ideally use actual availableCopies
            const total = book.totalCopies || 1;
            const sold = book.flashSaleSold || 0;
            const percentSold = Math.min(100, Math.floor((sold / total) * 100));

            return (
              <div key={book._id} className="flash-sale-card" onClick={() => navigate(`/books/${book._id}`)}>
                <div className="flash-sale-cover">
                  {book.coverImage ? (
                    <img src={getCoverUrl(book.coverImage)} alt={book.title} />
                  ) : (
                    <div className="book-card-cover-placeholder">?</div>
                  )}
                </div>
                <div className="flash-sale-info">
                  <h4 className="flash-sale-book-title">{book.title}</h4>
                  <div className="flash-sale-price-row">
                    <span className="flash-sale-new-price">{discountedPrice.toLocaleString()} đ</span>
                    <span className="flash-sale-badge">-{book.discountPercent}%</span>
                  </div>
                  <div className="flash-sale-old-price">{originalPrice.toLocaleString()} đ</div>
                  
                  <div className="flash-sale-progress">
                    <div className="flash-sale-progress-bar">
                      <div className="flash-sale-progress-fill" style={{ width: `${percentSold}%` }}></div>
                    </div>
                    <span className="flash-sale-progress-text">Đã bán {sold}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
