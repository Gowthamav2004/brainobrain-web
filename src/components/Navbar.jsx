import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Home, Info, BookOpen, Award, Phone, Image, Calendar, FileText, Mail, PhoneCall, ChevronRight } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location]);

  const navItems = [
    { label: 'HOME', path: '/', icon: <Home size={20} /> },
    { label: 'ABOUT US', path: '/aboutus', icon: <Info size={20} /> },
    {
      label: 'PROGRAMS', icon: <BookOpen size={20} />, dropdown: [
        { label: 'Brainobrain Abacus', path: '/classes' },
        { label: 'NLP Leadership Camp', path: '/classes/nlp' },
      ]
    },
    { label: 'FRANCHISE', path: '/franchising', icon: <Award size={20} /> },
    {
      label: 'MEDIA', icon: <Image size={20} />, dropdown: [
        { label: 'Gallery', path: '/gallery' },
        { label: 'Events', path: '/events' },
        { label: 'Blogs', path: '/blog' },
        { label: 'Awards', path: '/awards' },
      ]
    },
    { label: 'CONTACT', path: '/contactus', icon: <Phone size={20} /> },
  ];

  const toggleDropdown = (label) => {
    setOpenDropdown(prev => prev === label ? null : label);
  };

  return (
    <>
      {/* ─── Top Header Bar ─── */}
      <div className="top-header">
        <div className="top-header-inner">
          <Link to="/" className="top-header-logo">
            <img src="/logo.png" alt="Brainobrain Logo" className="top-logo-img" />
            <span className="top-logo-text">
              <span className="logo-title"><span className="text-green">Braino</span><span className="text-red">brain</span></span>
              <span className="logo-subtext">Madurai</span>
            </span>
          </Link>
          <div className="top-header-right">
            <a href="tel:9600001600" className="top-header-item">
              <PhoneCall size={14} />
              <span>9600001600</span>
            </a>
            <a href="mailto:brainobrainmadurai@gmail.com" className="top-header-item">
              <Mail size={14} />
              <span>brainobrainmadurai@gmail.com</span>
            </a>
            <Link to="/contactus" className="top-header-cta">Find Center</Link>
          </div>
        </div>
      </div>

      {/* ─── Sidebar ─── */}
      <aside
        className={`sidebar ${sidebarOpen ? 'sidebar-expanded' : ''}`}
        onMouseEnter={() => setSidebarOpen(true)}
        onMouseLeave={() => { setSidebarOpen(false); setOpenDropdown(null); }}
      >
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const isActive = item.path && location.pathname === item.path;
            const isDropdownActive = item.dropdown && item.dropdown.some(d => location.pathname === d.path);

            if (item.dropdown) {
              return (
                <div key={item.label} className="sidebar-dropdown">
                  <button
                    className={`sidebar-link ${isDropdownActive ? 'active' : ''}`}
                    onClick={() => toggleDropdown(item.label)}
                    title={item.label}
                  >
                    <span className="sidebar-icon">{item.icon}</span>
                    <span className="sidebar-label">{item.label}</span>
                    <ChevronDown size={14} className={`sidebar-chevron ${openDropdown === item.label ? 'rotated' : ''}`} />
                  </button>
                  <div className={`sidebar-dropdown-menu ${openDropdown === item.label ? 'open' : ''}`}>
                    {item.dropdown.map((sub) => (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        className={`sidebar-dropdown-item ${location.pathname === sub.path ? 'active' : ''}`}
                      >
                        <ChevronRight size={14} />
                        <span>{sub.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                title={item.label}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span className="sidebar-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* ─── Mobile Header ─── */}
      <div className="mobile-header">
        <Link to="/" className="mobile-header-logo">
          <img src="/logo.png" alt="Brainobrain Logo" className="mobile-logo-img" />
          <span className="top-logo-text">
            <span className="logo-title"><span className="text-green">Braino</span><span className="text-red">brain</span></span>
            <span className="logo-subtext">Madurai</span>
          </span>
        </Link>
        <button className="mobile-menu-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={28} color="var(--primary-green)" /> : <Menu size={28} color="var(--primary-green)" />}
        </button>
      </div>

      {/* ─── Mobile Nav Drawer ─── */}
      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-contact">
          <a href="tel:9600001600" className="mobile-contact-item">
            <PhoneCall size={16} /> 9600001600
          </a>
          <a href="mailto:brainobrainmadurai@gmail.com" className="mobile-contact-item">
            <Mail size={16} /> brainobrainmadurai@gmail.com
          </a>
        </div>
        <nav className="mobile-nav">
          {navItems.map((item) => {
            if (item.dropdown) {
              return (
                <div key={item.label} className="mobile-nav-dropdown">
                  <button
                    className="mobile-nav-link"
                    onClick={() => toggleDropdown(item.label)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    <ChevronDown size={14} className={`mobile-chevron ${openDropdown === item.label ? 'rotated' : ''}`} />
                  </button>
                  {openDropdown === item.label && (
                    <div className="mobile-sub-menu">
                      {item.dropdown.map((sub) => (
                        <Link key={sub.path} to={sub.path} className="mobile-sub-link">
                          <ChevronRight size={14} /> {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link key={item.path} to={item.path} className={`mobile-nav-link ${location.pathname === item.path ? 'active' : ''}`}>
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <Link to="/contactus" className="mobile-drawer-cta">Find Center</Link>
      </div>
    </>
  );
};

export default Navbar;
