import React from 'react';

export default function Footer() {
  return (
    <>
      <div className="download-app-section">
        <h2 className="download-title">Tải Xuống Để Trải Nghiệm Tốt Hơn<br/>Ứng Dụng Thư Viện</h2>
        <div className="download-buttons">
          <button className="app-btn">
            <span className="icon">🍎</span>
            <div className="text-container">
              <span className="small-text">Download on the</span>
              <span className="large-text">App Store</span>
            </div>
          </button>
          <button className="app-btn">
            <span className="icon">▶️</span>
            <div className="text-container">
              <span className="small-text">GET IT ON</span>
              <span className="large-text">Google Play</span>
            </div>
          </button>
        </div>
      </div>
      
      <footer className="main-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h2 className="footer-logo">Thư Viện</h2>
            <p className="footer-desc">
              Thư Viện là nền tảng đặt mượn sách hàng đầu, mang đến trải nghiệm tiện lợi và nhanh chóng cho mọi độc giả. Chúng tôi cam kết chất lượng, tốc độ và sự hài lòng trong từng trang sách của bạn.
            </p>
            <div className="footer-social">
              <a href="#" className="social-icon">f</a>
              <a href="#" className="social-icon">t</a>
              <a href="#" className="social-icon">in</a>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h3>CÔNG TY</h3>
              <ul>
                <li><a href="#">Trang chủ</a></li>
                <li><a href="#">Giới thiệu</a></li>
                <li><a href="#">Giao sách</a></li>
                <li><a href="#">Chính sách bảo mật</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>LIÊN HỆ</h3>
              <ul>
                <li style={{ fontSize: "13px", marginBottom: "12px" }}>1900 - 1868</li>
                <li style={{ fontSize: "13px" }}>contact@thuvien.com</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>Copyright © 2026 ThuVien.com - All Right Reserved</p>
        </div>
      </footer>
    </>
  );
}
