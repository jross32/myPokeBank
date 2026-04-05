import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Spinner from './components/ui/Spinner';

import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Sets from './pages/Sets';
import SetDetail from './pages/SetDetail';
import Collection from './pages/Collection';
import AddToCollection from './pages/AddToCollection';
import Marketplace from './pages/Marketplace';
import CreateListing from './pages/CreateListing';
import MyListings from './pages/MyListings';
import Inventory from './pages/Inventory';
import AddInventory from './pages/AddInventory';
import ScanCards from './pages/ScanCards';
import CardDetail from './pages/CardDetail';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center items-center min-h-screen"><Spinner size="lg" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <div className="flex justify-center items-center min-h-screen"><Spinner size="lg" /></div>;

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/sets" element={<Sets />} />
        <Route path="/sets/:id" element={<SetDetail />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/cards/:id" element={<CardDetail />} />

        {/* Private */}
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/collection" element={<PrivateRoute><Collection /></PrivateRoute>} />
        <Route path="/collection/add" element={<PrivateRoute><AddToCollection /></PrivateRoute>} />
        <Route path="/marketplace/create" element={<PrivateRoute><CreateListing /></PrivateRoute>} />
        <Route path="/marketplace/my" element={<PrivateRoute><MyListings /></PrivateRoute>} />
        <Route path="/inventory" element={<PrivateRoute><Inventory /></PrivateRoute>} />
        <Route path="/inventory/add" element={<PrivateRoute><AddInventory /></PrivateRoute>} />
        <Route path="/scan" element={<PrivateRoute><ScanCards /></PrivateRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
