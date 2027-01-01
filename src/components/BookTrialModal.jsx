import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { API_URL } from '../config/api';
import './ReferFriendModal.css';

const initialForm = {
  studentName: '',
  studentAge: '',
  studentPhone: '',
  city: '',
  studentAddress: '',
  message: ''
};

const BookTrialModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const handleOpen = () => {
      setStatus(null);
      setIsOpen(true);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('openBookTrialModal', handleOpen);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('openBookTrialModal', handleOpen);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          type: 'student'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.success || data.id)) {
        setStatus('success');
        setFormData(initialForm);
        setTimeout(() => setIsOpen(false), 2000);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="refer-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Student Enquiry"
      onClick={() => setIsOpen(false)}
    >
      <div className="refer-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="refer-modal-close"
          onClick={() => setIsOpen(false)}
          aria-label="Close Student Enquiry popup"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        <h2 className="refer-modal-title">STUDENT ENQUIRY</h2>
        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'rgba(255,255,255,0.9)', margin: '-10px 0 16px' }}>
          Want to enroll your child? Fill in the details and we&apos;ll get back to you.
        </p>

        {status === 'success' && (
          <div className="refer-status success">Thank you! Your student enquiry has been submitted.</div>
        )}
        {status === 'error' && (
          <div className="refer-status error">Could not submit enquiry. Please try again.</div>
        )}

        <form onSubmit={handleSubmit} className="refer-modal-form">
          <input
            type="text"
            placeholder="Student Name"
            value={formData.studentName}
            onChange={(e) => handleChange('studentName', e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Student Age"
            value={formData.studentAge}
            onChange={(e) => handleChange('studentAge', e.target.value)}
            required
          />
          <div className="refer-phone-row">
            <span className="refer-phone-prefix">IN +91</span>
            <input
              type="tel"
              placeholder="Phone Number"
              value={formData.studentPhone}
              onChange={(e) => handleChange('studentPhone', e.target.value)}
              required
            />
          </div>
          <input
            type="text"
            placeholder="City"
            value={formData.city}
            onChange={(e) => handleChange('city', e.target.value)}
            required
          />
          <textarea
            rows={2}
            placeholder="Student Address"
            value={formData.studentAddress}
            onChange={(e) => handleChange('studentAddress', e.target.value)}
          />
          <textarea
            rows={3}
            placeholder="Your Message"
            value={formData.message}
            onChange={(e) => handleChange('message', e.target.value)}
          />

          <button type="submit" className="refer-submit-btn" disabled={submitting}>
            {submitting ? 'SENDING...' : 'SEND ENQUIRY'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookTrialModal;
