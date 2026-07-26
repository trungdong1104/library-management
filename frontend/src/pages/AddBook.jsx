import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import CoverUpload from "../components/CoverUpload";
import { BOOK_CATEGORIES } from "../utils/categories";

const initial = { title: "", author: "", isbn: "", category: BOOK_CATEGORIES[0], description: "", totalCopies: 1, publishedYear: "", publisher: "", coverImage: "", price: 0 };

export default function AddBook() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "totalCopies" || name === "publishedYear" || name === "price" ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      await api.post("/books", form);
      setSuccess("Đã thêm sách vào danh mục.");
      setForm(initial);
    } catch (err) {
      setError(err.response?.data?.message || "Thêm sách thất bại.");
    }
  };

  return (
    <div>
      <main  >
        <div className="page-head">
          <div>
            <h1 className="page-title">Thêm sách mới</h1>
            <p className="page-sub">Bổ sung đầu sách vào danh mục</p>
          </div>
          <button className="btn btn-ghost" onClick={() => navigate("/books")}>← Quay lại</button>
        </div>
        <div className="form-card">
          <p className="form-section-title">Thông tin sách</p>
          <form onSubmit={handleSubmit}>
            <CoverUpload currentImage={form.coverImage} onUpload={(url) => setForm({ ...form, coverImage: url })} />
            <div className="form-grid">
              <div className="field field-full"><label>Tên sách *</label><input name="title" value={form.title} onChange={handleChange} required /></div>
              <div className="field"><label>Tác giả *</label><input name="author" value={form.author} onChange={handleChange} required /></div>

              <div className="field">
                <label>Thể loại</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  {BOOK_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="field"><label>Số lượng bản sao *</label><input name="totalCopies" type="number" min={1} value={form.totalCopies} onChange={handleChange} required /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div className="field">
                  <label>Giá bán (VNĐ) - Nhập 0 nếu không bán</label>
                  <input name="price" type="number" min="0" value={form.price} onChange={handleChange} />
                </div>
                <div className="field">
                  <label>Năm xuất bản</label>
                  <input name="publishedYear" type="number" value={form.publishedYear} onChange={handleChange} />
                </div>
              </div>
              <div className="field field-full"><label>Nhà xuất bản</label><input name="publisher" value={form.publisher} onChange={handleChange} /></div>
              <div className="field field-full"><label>Mô tả</label><textarea name="description" rows={3} value={form.description} onChange={handleChange} /></div>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary">Thêm sách</button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate("/books")}>Hủy</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

