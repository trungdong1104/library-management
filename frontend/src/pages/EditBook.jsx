import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import CoverUpload from "../components/CoverUpload";
import MultipleCoverUpload from "../components/MultipleCoverUpload";
import { BOOK_CATEGORIES } from "../utils/categories";

export default function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ 
    title: "", author: "", isbn: "", category: BOOK_CATEGORIES[0], 
    description: "", totalCopies: 1, availableCopies: 1, publishedYear: "", publisher: "", price: 0,
    isFlashSale: false, discountPercent: 0, flashSaleSold: 0,
    additionalImages: []
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get(`/books/${id}`).then((res) => {
      const book = res.data;
      setForm({
        ...book,
        price: book.price || 0,
        restockDate: book.restockDate ? new Date(book.restockDate).toISOString().split('T')[0] : ""
      });
    }).catch(() => navigate("/books"));
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let finalValue = value;
    if (type === "checkbox") finalValue = checked;
    else if (name === "totalCopies" || name === "publishedYear" || name === "price" || name === "discountPercent" || name === "flashSaleSold") finalValue = Number(value);
    
    setForm({ ...form, [name]: finalValue });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      await api.put(`/books/${id}`, form);
      setSuccess("Đã cập nhật thông tin sách.");
    } catch (err) {
      setError(err.response?.data?.message || "Cập nhật thất bại.");
    }
  };

  if (!form) return <div style={{ padding: 40, textAlign: "center" }}>Đang tải...</div>;


  return (
    <div>
      <main  >
        <div className="page-head">
          <div>
            <h1 className="page-title">Chỉnh sửa sách</h1>
            <p className="page-sub">{form.title}</p>
          </div>
          <button className="btn btn-ghost" onClick={() => navigate("/books")}>← Quay lại</button>
        </div>
        <div className="form-card">
          <p className="form-section-title">Thông tin sách</p>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", gap: "32px", alignItems: "flex-start" }}>
              <CoverUpload currentImage={form.coverImage} onUpload={(url) => setForm({ ...form, coverImage: url })} />
              <div style={{ width: "1px", background: "var(--border-light)", alignSelf: "stretch" }}></div>
              <MultipleCoverUpload currentImages={form.additionalImages} onUpload={(urls) => setForm({ ...form, additionalImages: urls })} />
            </div>
            <div className="form-grid">
              <div className="field field-full"><label>Tên sách *</label><input name="title" value={form.title} onChange={handleChange} required /></div>
              <div className="field"><label>Tác giả *</label><input name="author" value={form.author} onChange={handleChange} required /></div>

              <div className="field">
                <label>Thể loại</label>
                <select name="category" value={form.category || ""} onChange={handleChange}>
                  <option value="">Chọn thể loại</option>
                  {BOOK_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div className="field">
                  <label>Số lượng bản (Tổng) *</label>
                  <input name="totalCopies" type="number" min="1" value={form.totalCopies} onChange={handleChange} required />
                </div>
                <div className="field">
                  <label>Tồn kho (Có sẵn) *</label>
                  <input name="availableCopies" type="number" min="0" value={form.availableCopies} onChange={(e) => setForm({...form, availableCopies: Number(e.target.value)})} required />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div className="field">
                  <label>Giá bán (VNĐ) - Nhập 0 nếu không bán</label>
                  <input name="price" type="number" min="0" value={form.price} onChange={handleChange} />
                </div>
                <div className="field">
                  <label>Năm xuất bản</label>
                  <input name="publishedYear" type="number" value={form.publishedYear || ""} onChange={handleChange} />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div className="field">
                  <label>Nhà xuất bản</label>
                  <input name="publisher" value={form.publisher || ""} onChange={handleChange} />
                </div>
                <div className="field">
                  <label>Ngày có hàng dự kiến</label>
                  <input name="restockDate" type="date" value={form.restockDate || ""} onChange={handleChange} />
                </div>
              </div>
              <div className="field field-full"><label>Mô tả</label><textarea name="description" rows={3} value={form.description || ""} onChange={handleChange} /></div>
            </div>

            <div className="form-card" style={{ marginTop: 24, padding: 24, background: "var(--primary-light)", border: "1px solid var(--primary)", borderRadius: "var(--radius-lg)" }}>
              <p className="form-section-title" style={{ color: "var(--primary)" }}>Cài đặt Flash Sale</p>
              <div className="form-grid">
                <div className="field field-full" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input type="checkbox" name="isFlashSale" checked={form.isFlashSale} onChange={handleChange} style={{ width: 20, height: 20 }} />
                  <label style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Đưa vào Flash Sale</label>
                </div>
                {form.isFlashSale && (
                  <>
                    <div className="field">
                      <label>Phần trăm giảm giá (%)</label>
                      <input name="discountPercent" type="number" min="0" max="100" value={form.discountPercent} onChange={handleChange} />
                    </div>
                    <div className="field">
                      <label>Số lượng đã bán (Flash Sale)</label>
                      <input name="flashSaleSold" type="number" min="0" value={form.flashSaleSold} onChange={handleChange} />
                    </div>
                  </>
                )}
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary">Cập nhật</button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate("/books")}>Hủy</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

