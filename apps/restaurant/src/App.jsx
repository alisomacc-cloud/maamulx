import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';

// 1. Ka soo import-garee Dashboard-ka iyo Login-ka
import Dashboard from './pages/Dashboard'; 
import AdminLogin from "./pages/Login";

// 2. KA SOO IMPORT-GAREE FAYLKAAGA SAXDA AH EE ORDERS.TSX (halka uu kaga jiro pages)
import Orders from './pages/Orders'; // Haddiise uu ku jiro meel kale beddel halkaan

// Bogagga kale ee ku meel gaarka ah (haddii aadan weli faylashooda samayn)
const Menu = () => <div className="p-8"><h1 className="text-2xl font-bold">Menu Management</h1></div>;
const Tables = () => <div className="p-8"><h1 className="text-2xl font-bold">Tables & QR Ordering</h1></div>;
const Staff = () => <div className="p-8"><h1 className="text-2xl font-bold">Staff Management</h1></div>;
const Inventory = () => <div className="p-8"><h1 className="text-2xl font-bold">Inventory Management</h1></div>;
const Reports = () => <div className="p-8"><h1 className="text-2xl font-bold">Reports & Analytics</h1></div>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<AdminLogin />} />

        <Route element={<RootLayout />}>
          <Route path="/" element={<Dashboard />} />
          {/* Halkan hadda wuxuu isticmaalayaa Orders.tsx oo buuxa */}
          <Route path="/orders" element={<Orders />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/tables" element={<Tables />} />
          <Route path="/staff" element={<Staff />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}