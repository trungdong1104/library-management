import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import api from "../services/api";

export default function Statistics() {
  const [overview, setOverview] = useState(null);
  const [topBooks, setTopBooks] = useState([]);
  const [borrowsByMonth, setBorrowsByMonth] = useState([]);
  const [booksByCategory, setBooksByCategory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/stats/overview"), 
      api.get("/stats/most-borrowed"),
      api.get("/stats/borrows-by-month"),
      api.get("/stats/books-by-category")
    ])
      .then(([o, t, bm, bc]) => { 
        setOverview(o.data); 
        setTopBooks(t.data);
        
        // Format months
        const formattedMonths = bm.data.map(item => ({
          name: `T${item.month}/${item.year.toString().slice(-2)}`,
          'Lượt mượn': item.count
        }));
        setBorrowsByMonth(formattedMonths);
        setBooksByCategory(bc.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const cards = [
    { label: "Tổng đầu sách", key: "totalBooks", variant: "primary" },
    { label: "Tổng độc giả", key: "totalMembers", variant: "success" },
    { label: "Đang mượn", key: "currentlyBorrowed", variant: "accent" },
    { label: "Quá hạn", key: "overdue", variant: "warning" },
  ];

  return (
    <>
      <div className="section-header">
        <div>
          <h2 className="section-title">Thống kê & Báo cáo</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Tổng quan hoạt động của hệ thống thư viện</p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-muted)" }}>Đang tải dữ liệu...</p>
      ) : (
        <>
          <div className="stats-grid">
            {cards.map((c) => (
              <div key={c.key} className={`stat-card ${c.variant}`}>
                <p className="stat-label">{c.label}</p>
                <p className="stat-value">{overview?.[c.key] ?? 0}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: 24, marginBottom: 24 }}>
            <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, marginBottom: 24, color: "var(--text-main)" }}>Xu hướng mượn sách (6 tháng)</h3>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={borrowsByMonth}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-lg)' }}
                      cursor={{ fill: 'var(--bg-hover)' }}
                    />
                    <Bar dataKey="Lượt mượn" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, marginBottom: 24, color: "var(--text-main)" }}>Phân bổ Thể loại sách</h3>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={booksByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {booksByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div style={{ background: "var(--bg-card)", padding: 24, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-sm)" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18, marginBottom: 16, color: "var(--text-main)" }}>
              Top 5 sách được mượn nhiều nhất
            </h3>

            {topBooks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📊</div>
                <p className="empty-state-title">Chưa có dữ liệu thống kê</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: 60 }}>#</th>
                      <th>Tên sách</th>
                      <th>Tác giả</th>
                      <th style={{ textAlign: "right" }}>Lượt mượn</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topBooks.map((book, i) => (
                      <tr key={book.bookId}>
                        <td>
                          <span className="badge badge-low" style={{ background: i < 3 ? "var(--warning-light)" : "var(--bg-hover)", color: i < 3 ? "var(--warning)" : "var(--text-muted)" }}>
                            {i + 1}
                          </span>
                        </td>
                        <td style={{ fontWeight: 500, color: "var(--text-main)" }}>{book.title}</td>
                        <td style={{ color: "var(--text-muted)" }}>{book.author}</td>
                        <td style={{ textAlign: "right" }}>
                          <span className="badge badge-ok">{book.borrowCount} lượt</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
