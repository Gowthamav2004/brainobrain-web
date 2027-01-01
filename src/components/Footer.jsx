import { Link } from 'react-router-dom';
import { Globe, Users, MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import './Footer.css';

const Footer = () => {
  const { settings } = useContent();

  const phone = settings?.phone || '9600001300';
  const email = settings?.email || 'brainobrainmadurai@gmail.com';
  const addressLine1 = settings?.address_line1 || 'East Veli Street';
  const addressLine2 = settings?.address_line2 || 'New Mahalipatti Road';
  const city = settings?.city || 'Madurai';
  const pincode = settings?.pincode || '625001';
  const instaUrl = settings?.instagram_url || 'https://www.instagram.com/brainobrain_madurai/';
  const fbUrl = settings?.facebook_url || 'https://www.facebook.com/brainobrainmadurai';
  const waUrl = settings?.whatsapp_chat_url || `https://wa.me/${settings?.whatsapp || '919600001300'}`;

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-col">
          <div className="footer-logo">
            <img src={settings?.logo_url || '/logo.png'} alt="Brainobrain" />
          </div>
          <p className="footer-desc">
            Parents want the best for their child’s education.<br />
            Improving their skills promote better hope for the future.<br />
            Our programs develop skills and motivation,<br />
            so children achieve life long benefits and become tomorrow’s leaders.
          </p>
          <div className="social-links">
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="social-link" title="WhatsApp"><MessageCircle size={20} /></a>
            <a href={fbUrl} target="_blank" rel="noopener noreferrer" className="social-link" title="Facebook"><Users size={20} /></a>
            <a href={instaUrl} target="_blank" rel="noopener noreferrer" className="social-link" title="Instagram"><Globe size={20} /></a>
          </div>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/aboutus">About Us</Link></li>
            <li><Link to="/classes">Courses</Link></li>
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
              <a href={`tel:${phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>{phone}</a>
            </li>
            <li>
              <Mail size={18} className="contact-icon" />
              <a href={`mailto:${email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{email}</a>
            </li>
            <li>
              <MapPin size={18} className="contact-icon" />
              <span style={{ lineHeight: '1.4' }}>
                {addressLine1},<br/>
                {addressLine2},<br/>
                {city} - {pincode}
              </span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} {settings?.site_title || 'Brainobrain Madurai'}. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
