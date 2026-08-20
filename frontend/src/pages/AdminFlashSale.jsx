import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getCoverUrl } from "../utils/imageHelper";
import socket from "../services/socket";

export default function AdminFlashSale() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchFlashSaleBooks = async () => {
    try {
      setLoading(true);
      const res = await api.get("/books?isFlashSale=true&limit=100");
      setBooks(res.data.books || res.data || []);
    } catch (err) {
      console.error("Lỗi lấy danh sách Flash Sale:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashSaleBooks();
    
    socket.on("books_updated", fetchFlashSaleBooks);
    
    return () => {
      socket.off("books_updated", fetchFlashSaleBooks);
    }
  }, []);

  const handleRemove = async (book) => {
    if (!window.confirm(`Gỡ "${book.title}" khỏi Flash Sale?`)) return;
    try {
      await api.put(`/books/${book._id}`, { isFlashSale: false });
      setBooks(books.filter(b => b._id !== book._id));
    } catch (err) {
      alert("Gỡ thất bại.");
    }
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center" }}>Đang tải...</div>;
  }

  return (
    <main>
      <div className="page-head">
        <div>
          <h1 className="page-title">Quản lý Flash Sale</h1>
          <p className="page-sub">Danh sách các sách đang được khuyến mãi Flash Sale</p>
        </div>
      </div>

      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>Bìa sách</th>
              <th>Tựa đề</th>
              <th>Giá gốc</th>
              <th>Giảm giá</th>
              <th>Giá sau giảm</th>
              <th>Đã bán (FS)</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                  Chưa có sách nào trong Flash Sale
                </td>
              </tr>
            ) : (
              books.map(book => {
                const originalPrice = book.price || 0;
                const discount = book.discountPercent || 0;
                const newPrice = originalPrice * (1 - discount / 100);

                return (
                  <tr key={book._id}>
                    <td>
                      <div style={{ width: 40, height: 60, background: "var(--bg-hover)", borderRadius: 4, overflow: "hidden" }}>
                        {book.coverImage && <img src={getCoverUrl(book.coverImage)} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{book.title}</div>
                      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{book.author}</div>
                    </td>
                    <td>{originalPrice.toLocaleString()} đ</td>
                    <td>
                      <span className="badge" style={{ background: "var(--danger-light)", color: "var(--danger)" }}>-{discount}%</span>
                    </td>
                    <td style={{ fontWeight: 600, color: "var(--danger)" }}>{newPrice.toLocaleString()} đ</td>
                    <td>{book.flashSaleSold || 0}</td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/books/edit/${book._id}`)}>Sửa</button>
                        <button className="btn btn-sm btn-danger" style={{ background: "var(--danger-light)", color: "var(--danger)", border: "none" }} onClick={() => handleRemove(book)}>Gỡ FS</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
