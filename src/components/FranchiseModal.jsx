import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { X, CheckCircle2 } from 'lucide-react';
import { API_URL } from '../config/api';
import './FranchiseModal.css';

const SESSION_KEY = 'bob_enquiry_shown';

const FranchiseModal = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    enquiryType: '',
    message: ''
  });

  // Show once per browser session on fresh site open (not on every page navigation)
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) {
      setIsOpen(false);
      return undefined;
    }

    if (sessionStorage.getItem(SESSION_KEY) === '1') {
      return undefined;
    }

    let timer = 0;
    let cancelled = false;

    const openOnce = () => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        sessionStorage.setItem(SESSION_KEY, '1');
        setIsOpen(true);
        setSubmitSuccess(false);
        setErrorMessage('');
      }, 2000);
    };

    const introPlaying = document.querySelector('.intro-overlay');
    if (introPlaying) {
      const onDone = () => openOnce();
      window.addEventListener('site-intro-done', onDone);
      return () => {
        cancelled = true;
        window.removeEventListener('site-intro-done', onDone);
        window.clearTimeout(timer);
      };
    }

    openOnce();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Allow manual open from buttons (Book Trial / Franchise)
  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setSubmitSuccess(false);
      setErrorMessage('');
    };
    window.addEventListener('openFranchiseModal', handleOpen);
    return () => window.removeEventListener('openFranchiseModal', handleOpen);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleClose = () => setIsOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          city: formData.city,
          address: formData.address,
          message: `[${formData.enquiryType || 'General'}] ${formData.message}`.trim(),
          type: formData.enquiryType?.toLowerCase().includes('franchise') ? 'franchise' : 'student'
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && (data.success || data.id)) {
        setSubmitSuccess(true);
        setFormData({ name: '', email: '', phone: '', city: '', address: '', enquiryType: '', message: '' });
        setTimeout(() => setIsOpen(false), 2500);
      } else {
        setErrorMessage(data.error || 'Failed to submit enquiry. Please try again.');
      }
    } catch {
      setErrorMessage('Unable to connect to the server. Please try again or call us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="franchise-modal-overlay" onClick={handleClose}>
      <div
        className="franchise-modal-container enquiry-official animate-modal-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="franchise-modal-title"
      >
        <button className="franchise-modal-close-btn" onClick={handleClose} aria-label="Close enquiry form">
          <X size={20} />
        </button>

        <div className="enquiry-official-body">
          {submitSuccess ? (
            <div className="franchise-success-view">
              <div className="success-icon-wrapper">
                <CheckCircle2 size={56} className="text-success-anim" />
              </div>
              <h3>Thank You!</h3>
              <p>Your enquiry has been submitted successfully.</p>
              <button type="button" className="btn-enquiry-submit" onClick={handleClose}>Done</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="enquiry-official-form">
              <h2 id="franchise-modal-title" className="enquiry-official-title">Post an Enquiry</h2>
              {errorMessage && <div className="modal-error-alert">{errorMessage}</div>}

              <div className="enquiry-row-2">
                <input type="text" name="name" placeholder="Enter name" value={formData.name} onChange={handleChange} required />
                <input type="email" name="email" placeholder="Enter email" value={formData.email} onChange={handleChange} required />
              </div>

              <div className="enquiry-phone-row">
                <div className="enquiry-phone-prefix" aria-hidden="true">
                  <span className="flag">🇮🇳</span>
                  <span>+91</span>
                </div>
                <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
              </div>

              <input type="text" name="address" placeholder="Enter address" value={formData.address} onChange={handleChange} required />
              <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} required />

              <select name="enquiryType" value={formData.enquiryType} onChange={handleChange} required>
                <option value="" disabled>Type of Enquiry</option>
                <option value="Student Enquiry">Student Enquiry</option>
                <option value="Online Class Enquiry">Online Class Enquiry</option>
                <option value="Franchisee Enquiry">Franchisee Enquiry</option>
                <option value="Faculty Enquiry">Faculty Enquiry</option>
                <option value="General Enquiry">General Enquiry</option>
              </select>

              <textarea name="message" rows="4" placeholder="Type your message" value={formData.message} onChange={handleChange} required />

              <button type="submit" className="btn-enquiry-submit" disabled={isSubmitting}>
                {isSubmitting ? 'SUBMITTING...' : 'SUBMIT'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default FranchiseModal;
