import { getCoverUrl } from "../utils/imageHelper";
import { useState, useRef } from "react";
import api from "../services/api";

export default function MultipleCoverUpload({ currentImages = [], onUpload }) {
  const [previews, setPreviews] = useState(currentImages || []);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const handleFile = async (e) => {
    const files = Array.from(e.target.files);
    if (!files || files.length === 0) return;
    setError("");

    // Preview tức thì
    const objectUrls = files.map(file => URL.createObjectURL(file));
    const newPreviews = [...previews, ...objectUrls];
    setPreviews(newPreviews);

    // Upload lên server
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append("covers", file);
      });
      
      const res = await api.post("/upload/book-covers-multiple", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      // Update with real URLs from server
      const updatedImages = [...currentImages, ...res.data.imageUrls];
      // Note: Object URLs will be lost on rerender unless we do something complex, 
      // but usually the parent component will re-render this with real URLs.
      onUpload(updatedImages);
      setPreviews(updatedImages);
      
    } catch (err) {
      setError("Upload thất bại. Chỉ chấp nhận JPG/PNG/WEBP.");
      setPreviews(currentImages || []);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = ""; // reset input
    }
  };

  const handleRemove = (index) => {
    const updatedImages = [...currentImages];
    updatedImages.splice(index, 1);
    onUpload(updatedImages);
    setPreviews(updatedImages);
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 10 }}>
        Ảnh phụ (Các trang khác)
      </label>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        {previews.map((preview, index) => (
          <div key={index} style={{ position: "relative" }}>
            <div
              style={{
                width: 80, height: 112, flexShrink: 0,
                background: "transparent",
                border: `1px solid var(--border-light)`,
                borderRadius: 6, overflow: "hidden",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <img src={preview.startsWith("blob:") ? preview : getCoverUrl(preview)}
                alt={`Ảnh phụ ${index + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <button 
              type="button"
              onClick={() => handleRemove(index)}
              style={{
                position: "absolute", top: -8, right: -8,
                background: "var(--danger)", color: "white",
                border: "none", borderRadius: "50%", width: 20, height: 20,
                fontSize: 10, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center"
              }}
            >
              ✕
            </button>
          </div>
        ))}

        {/* Nút thêm ảnh */}
        <div
          onClick={() => !uploading && inputRef.current.click()}
          style={{
            width: 80, height: 112, flexShrink: 0,
            background: "var(--paper)",
            border: `2px dashed var(--rule)`,
            borderRadius: 6, overflow: "hidden", cursor: uploading ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "border-color 0.15s",
          }}
        >
          <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>+</div>
            <div style={{ fontSize: 10 }}>{uploading ? "Đang tải..." : "Thêm ảnh"}</div>
          </div>
        </div>
      </div>

      {error && <p style={{ color: "var(--terracotta)", fontSize: 13, marginTop: 8 }}>{error}</p>}
      <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
        JPG, PNG, WEBP — có thể chọn nhiều file
      </p>

      <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp"
        onChange={handleFile} style={{ display: "none" }} />
    </div>
  );
}
