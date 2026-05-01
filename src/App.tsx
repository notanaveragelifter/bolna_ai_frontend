import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Nav from './components/Nav';
import Ticker from './components/Ticker';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import DebtorDetail from './pages/DebtorDetail';

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Ticker />
      <Routes>
        <Route path="/"           element={<Dashboard />} />
        <Route path="/upload"     element={<Upload />} />
        <Route path="/debtor/:id" element={<DebtorDetail />} />
      </Routes>
    </BrowserRouter>
  );
}
