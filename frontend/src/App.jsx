import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./layouts/Layout";

import DashboardPage from "./pages/DashboardPage";
import CustomersPage from "./pages/CustomersPage";
import ProductsPage from "./pages/ProductsPage";
import RoomsPage from "./pages/RoomsPage";
import StockEntryPage from "./pages/StockEntryPage";
import StockExitPage from "./pages/StockExitPage";
import StockPage from "./pages/StockPage";
import ReportsPage from "./pages/ReportsPage";
import BackupPage from "./pages/BackupPage";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/stock-entry" element={<StockEntryPage />} />
          <Route path="/stock-exit" element={<StockExitPage />} />
          <Route path="/stocks" element={<StockPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/backup" element={<BackupPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;