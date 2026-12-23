import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth';
import Protected from './components/Protected';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Repairs from './pages/Repairs';
import RepairDetail from './pages/RepairDetail';
import Resources from './pages/Resources';
import Documents from './pages/Documents';
import Certificates from './pages/Certificates';
import VerifyCertificate from './pages/VerifyCertificate';
import Scan from './pages/Scan';
import CompanyAdmin from './pages/CompanyAdmin';
import SuperAdmin from './pages/SuperAdmin';
import Operations from './pages/Operations';
import {
  AssetScanPage, FieldOfflinePage, InventoryTracePage, MapPage, MaintenancePage,
  OperationalReportPage, ProjectCostsPage, SafetyPage,
} from './pages/Enterprise';
import './index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/verify/:certId" element={<VerifyCertificate />} />
    <Route element={<Protected><Layout /></Protected>}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/repairs" element={<Repairs />} />
      <Route path="/repairs/:id" element={<RepairDetail />} />
      <Route path="/scan/:token" element={<Scan />} />
      <Route path="/asset-scan/:token" element={<AssetScanPage />} />
      <Route path="/customers" element={<Resources key="customers" kind="customers" />} />
      <Route path="/assets" element={<Resources key="assets" kind="assets" />} />
      <Route path="/batches" element={<Resources key="batches" kind="batches" />} />
      <Route path="/documents" element={<Documents />} />
      <Route path="/certificates" element={<Certificates />} />
      <Route path="/admin" element={<CompanyAdmin />} />
      <Route path="/platform" element={<SuperAdmin />} />
      <Route path="/requests" element={<Operations kind="requests" />} />
      <Route path="/projects" element={<Operations kind="projects" />} />
      <Route path="/work-orders" element={<Operations kind="work-orders" />} />
      <Route path="/inventory" element={<Operations kind="inventory" />} />
      <Route path="/quality" element={<Operations kind="quality" />} />
      <Route path="/support" element={<Operations kind="support" />} />
      <Route path="/notifications" element={<Operations kind="notifications" />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/field-offline" element={<FieldOfflinePage />} />
      <Route path="/safety" element={<SafetyPage />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/inventory-trace" element={<InventoryTracePage />} />
      <Route path="/project-costs" element={<ProjectCostsPage />} />
      <Route path="/reports" element={<OperationalReportPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></AuthProvider></BrowserRouter>
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((error) => console.error('Offline app shell registration failed:', error));
  });
}
