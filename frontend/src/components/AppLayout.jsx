import Sidebar from "./Sidebar";

export default function AppLayout({ children }) {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="app-main">
        {children}
      </main>
    </div>
  );
}
