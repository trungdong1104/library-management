import { getCoverUrl } from "../utils/imageHelper";
import { useState, useRef } from "react";
import api from "../services/api";

const PLACEHOLDER = "http://localhost:5000/uploads/books/placeholder.png";

export default function CoverUpload({ currentImage, onUpload }) {
  const [preview, setPreview] = useState(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");

    // Preview tức thì
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    // Upload lên server
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("cover", file);
      const res = await api.post("/upload/book-cover", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onUpload(res.data.imageUrl);
    } catch (err) {
      setError("Upload thất bại. Chỉ chấp nhận JPG/PNG/WEBP dưới 3MB.");
      setPreview(currentImage || null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 10 }}>
        Ảnh bìa sách
      </label>

      <div style={{ display: "flex", gap: 20, alignItems: "flex-end" }}>
        {/* Preview ảnh */}
        <div
          onClick={() => inputRef.current.click()}
          style={{
            width: 100, height: 140, flexShrink: 0,
            background: preview ? "transparent" : "var(--paper)",
            border: `2px dashed ${preview ? "var(--sage)" : "var(--rule)"}`,
            borderRadius: 6, overflow: "hidden", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "border-color 0.15s",
          }}
        >
          {preview ? (
            <img src={preview.startsWith("blob:") ? preview : getCoverUrl(preview)}
              alt="Bìa sách" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
              <div style={{ fontSize: 28, marginBottom: 4 }}>📷</div>
              <div style={{ fontSize: 11 }}>Click để chọn</div>
            </div>
          )}
        </div>

        {/* Nút chọn file */}
        <div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => inputRef.current.click()} disabled={uploading}>
            {uploading ? "Đang upload..." : preview ? "Đổi ảnh" : "Chọn ảnh"}
          </button>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
            JPG, PNG, WEBP — tối đa 3MB
          </p>
          {preview && (
            <button type="button" className="btn btn-danger btn-sm" style={{ marginTop: 6 }}
              onClick={() => { setPreview(null); onUpload(""); }}>
              Xóa ảnh
            </button>
          )}
        </div>
      </div>

      {error && <p style={{ color: "var(--terracotta)", fontSize: 13, marginTop: 8 }}>{error}</p>}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp"
        onChange={handleFile} style={{ display: "none" }} />
    </div>
  );
}
