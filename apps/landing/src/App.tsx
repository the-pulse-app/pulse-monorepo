import { Routes, Route } from 'react-router-dom';
import AppContent from './AppContent';
import TerminosCondiciones from './pages/TerminosCondiciones';
import MoveLanding from './pages/MoveLanding';
import './index.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<AppContent />} />
      <Route path="/move" element={<MoveLanding />} />
      <Route path="/tyc" element={<TerminosCondiciones />} />
    </Routes>
  );
}

export default App;
