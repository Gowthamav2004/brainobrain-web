import { Link } from 'react-router-dom';
import { Globe, Users, MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-col">
          <div className="footer-logo">
            <img src="/logo.png" alt="Brainobrain" />
            <div className="logo-text">
              <div className="logo-title"><span className="text-green">Braino</span><span className="text-red">brain</span></div>
              <span className="logo-subtext" style={{ fontSize: '0.8rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#cbd5e1' }}>Madurai</span>
            </div>
          </div>
          <p className="footer-desc">
            Empowering the children of Madurai with Advanced Abacus Learning and NLP activities to reach greater heights.
          </p>
          <div className="social-links">
            <a href="#" className="social-link"><Globe size={20} /></a>
            <a href="#" className="social-link"><Users size={20} /></a>
            <a href="#" className="social-link"><MessageCircle size={20} /></a>
          </div>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/aboutus">About Us</Link></li>
            <li><Link to="/classes">Programs</Link></li>
            <li><Link to="/franchising">Franchising</Link></li>
            <li><Link to="/awards">Awards</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Contact Us</h4>
          <ul className="footer-contact">
            <li>
              <Phone size={18} className="contact-icon" />
              <span>9600001600</span>
            </li>
            <li>
              <Mail size={18} className="contact-icon" />
              <span>brainobrainmadurai@gmail.com</span>
            </li>
            <li>
              <MapPin size={18} className="contact-icon" />
              <span style={{ lineHeight: '1.4' }}>East Veli Street,<br/>New Mahalipatti Road,<br/>Madurai - 625001</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Brainobrain Madurai. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
