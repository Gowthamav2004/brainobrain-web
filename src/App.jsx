import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Programs from './pages/Programs';
import NlpCamp from './pages/NlpCamp';
import Franchising from './pages/Franchising';
import Awards from './pages/Awards';
import Blogs from './pages/Blogs';
import Events from './pages/Events';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Faq from './pages/Faq';
import CenterDetails from './pages/CenterDetails';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import { ContentProvider } from './context/ContentContext';
import FloatingSocials from './components/FloatingSocials';
import FranchiseModal from './components/FranchiseModal';
import ReferFriendModal from './components/ReferFriendModal';
import BookTrialModal from './components/BookTrialModal';
import IntroOverlay from './components/IntroOverlay';
import './App.css';

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-container">
      {!isAdminRoute && <Navbar />}
      <main className={isAdminRoute ? 'main-content main-content-admin' : 'main-content'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/aboutus" element={<About />} />
          <Route path="/classes" element={<Programs />} />
          <Route path="/classes/nlp" element={<NlpCamp />} />
          <Route path="/franchising" element={<Franchising />} />
          <Route path="/center/:id" element={<CenterDetails />} />
          <Route path="/centers/:id" element={<CenterDetails />} />
          <Route path="/awards" element={<Awards />} />
          <Route path="/blog" element={<Blogs />} />
          <Route path="/events" element={<Events />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contactus" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <FloatingSocials />}
      {!isAdminRoute && <FranchiseModal />}
      {!isAdminRoute && <ReferFriendModal />}
      {!isAdminRoute && <BookTrialModal />}
      <IntroOverlay />
    </div>
  );
}

function App() {
  return (
    <ContentProvider>
      <Router>
        <AppShell />
      </Router>
    </ContentProvider>
  );
}

export default App;
