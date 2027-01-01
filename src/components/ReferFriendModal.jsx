import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { API_URL } from '../config/api';
import './ReferFriendModal.css';

const initialForm = {
  yourName: '',
  yourEmail: '',
  yourCity: '',
  yourPhone: '',
  isStudent: 'yes',
  friendName: '',
  friendEmail: '',
  friendCity: '',
  friendPhone: ''
};

const ReferFriendModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'

  useEffect(() => {
    const handleOpen = () => {
      setStatus(null);
      setIsOpen(true);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('openReferFriendModal', handleOpen);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('openReferFriendModal', handleOpen);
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
          name: `${formData.friendName} (Referred by ${formData.yourName})`,
          email: formData.friendEmail,
          phone: `+91 ${formData.friendPhone}`,
          city: formData.friendCity,
          address: `Referrer City: ${formData.yourCity}`,
          message: `[Refer A Friend] Referrer: ${formData.yourName} (${formData.yourEmail}, +91 ${formData.yourPhone}) | Child is Brainobrain student: ${formData.isStudent.toUpperCase()} | Friend: ${formData.friendName} (${formData.friendEmail}, +91 ${formData.friendPhone})`,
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
      aria-label="Refer a Friend"
      onClick={() => setIsOpen(false)}
    >
      <div className="refer-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="refer-modal-close"
          onClick={() => setIsOpen(false)}
          aria-label="Close Refer a Friend popup"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        <h2 className="refer-modal-title">REFER A FRIEND</h2>

        {status === 'success' && (
          <div className="refer-status success">Thank you! Your referral has been submitted.</div>
        )}
        {status === 'error' && (
          <div className="refer-status error">Could not submit referral. Please try again.</div>
        )}

        <form onSubmit={handleSubmit} className="refer-modal-form">
          <input
            type="text"
            placeholder="Your Name"
            value={formData.yourName}
            onChange={(e) => handleChange('yourName', e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            value={formData.yourEmail}
            onChange={(e) => handleChange('yourEmail', e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="City"
            value={formData.yourCity}
            onChange={(e) => handleChange('yourCity', e.target.value)}
            required
          />
          <div className="refer-phone-row">
            <span className="refer-phone-prefix">🇮🇳 +91</span>
            <input
              type="tel"
              placeholder="Phone Number"
              value={formData.yourPhone}
              onChange={(e) => handleChange('yourPhone', e.target.value)}
              required
            />
          </div>

          <div className="refer-radio-row">
            <span>IS YOUR CHILD A STUDENT OF BRAINOBRAIN?</span>
            <label>
              <input
                type="radio"
                name="isBobStudent"
                checked={formData.isStudent === 'yes'}
                onChange={() => handleChange('isStudent', 'yes')}
              />
              YES
            </label>
            <label>
              <input
                type="radio"
                name="isBobStudent"
                checked={formData.isStudent === 'no'}
                onChange={() => handleChange('isStudent', 'no')}
              />
              NO
            </label>
          </div>

          <h3 className="refer-subtitle">GIVE YOUR FRIEND&apos;S DETAILS</h3>

          <input
            type="text"
            placeholder="Name"
            value={formData.friendName}
            onChange={(e) => handleChange('friendName', e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            value={formData.friendEmail}
            onChange={(e) => handleChange('friendEmail', e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="City"
            value={formData.friendCity}
            onChange={(e) => handleChange('friendCity', e.target.value)}
            required
          />
          <div className="refer-phone-row">
            <span className="refer-phone-prefix">🇮🇳 +91</span>
            <input
              type="tel"
              placeholder="Phone Number"
              value={formData.friendPhone}
              onChange={(e) => handleChange('friendPhone', e.target.value)}
              required
            />
          </div>

          <button type="submit" className="refer-submit-btn" disabled={submitting}>
            {submitting ? 'SUBMITTING...' : 'SUBMIT'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReferFriendModal;
