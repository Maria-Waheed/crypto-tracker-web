import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Splash from './pages/Splash.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Home from './pages/Home.jsx';
import Detail from './pages/Detail.jsx';
import Settings from './pages/Settings.jsx';
import About from './pages/About.jsx';
import Help from './pages/Help.jsx';

function Private({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
function Public({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/home" replace /> : children;
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />
      <Route path="/home" element={<Private><Home /></Private>} />
      <Route path="/coin/:id" element={<Private><Detail /></Private>} />
      <Route path="/settings" element={<Private><Settings /></Private>} />
      <Route path="/help" element={<Private><Help /></Private>} />
      <Route path="/about" element={<Private><About /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
