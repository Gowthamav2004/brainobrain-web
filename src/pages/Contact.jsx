import React, { useState } from 'react';
import { Phone, Mail, Send, Building2, GraduationCap } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { API_URL } from '../config/api';
import './Contact.css';

const Contact = () => {
  const { settings } = useContent();

  const phone = settings?.phone || '9600001600';
  const email = settings?.email || 'brainobrainmadurai@gmail.com';
  // Franchise enquiry form state
  const [franchiseData, setFranchiseData] = useState({
    name: '', email: '', phone: '', city: '', address: '', message: ''
  });
  const [franchiseStatus, setFranchiseStatus] = useState(null);

  // Student enquiry form state
  const [studentData, setStudentData] = useState({
    studentName: '', studentAge: '', studentPhone: '', city: '', studentAddress: '', message: ''
  });
  const [studentStatus, setStudentStatus] = useState(null);

  const handleFranchiseChange = (e) => {
    const { name, value } = e.target;
    setFranchiseData(prev => ({ ...prev, [name]: value }));
  };

  const handleStudentChange = (e) => {
    const { name, value } = e.target;
    setStudentData(prev => ({ ...prev, [name]: value }));
  };

  const handleFranchiseSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...franchiseData, type: 'franchise' })
      });
      const data = await res.json();
      if (data.success) {
        setFranchiseStatus('success');
        setFranchiseData({ name: '', email: '', phone: '', city: '', address: '', message: '' });
      } else {
        setFranchiseStatus('error');
      }
    } catch (err) {
      setFranchiseStatus('error');
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...studentData, type: 'student' })
      });
      const data = await res.json();
      if (data.success) {
        setStudentStatus('success');
        setStudentData({ studentName: '', studentAge: '', studentPhone: '', city: '', studentAddress: '', message: '' });
      } else {
        setStudentStatus('error');
      }
    } catch (err) {
      setStudentStatus('error');
    }
  };

  return (
    <div className="page-container contact-page animate-fade-in">
      <div className="container section-padding">
        <h1 className="section-title text-center">Contact Us</h1>
        
        {/* ─── Two Enquiry Forms Side by Side ─── */}
        <div className="enquiry-grid">

          {/* Franchisee Enquiry */}
          <div className="glass contact-card enquiry-card">
            <div className="enquiry-card-header franchise-header">
              <Building2 size={22} />
              <h2>Franchisee Enquiry</h2>
            </div>
            <p className="text-light text-center mb-4">Interested in starting a Brainobrain center? Fill in your details below.</p>
            
            {franchiseStatus === 'success' && <div className="form-status success">Message sent successfully!</div>}
            {franchiseStatus === 'error' && <div className="form-status error">Failed to send message. Please try again.</div>}

            <form className="enquiry-form" onSubmit={handleFranchiseSubmit}>
              <div className="form-group">
                <input type="text" name="name" placeholder="Your Name" value={franchiseData.name} onChange={handleFranchiseChange} required />
              </div>
              <div className="form-group">
                <input type="email" name="email" placeholder="Your Email" value={franchiseData.email} onChange={handleFranchiseChange} required />
              </div>
              <div className="form-group">
                <input type="tel" name="phone" placeholder="Phone Number" value={franchiseData.phone} onChange={handleFranchiseChange} required />
              </div>
              <div className="form-group">
                <input type="text" name="city" placeholder="City" value={franchiseData.city} onChange={handleFranchiseChange} required />
              </div>
              <div className="form-group">
                <textarea name="address" placeholder="Your Address" rows="2" value={franchiseData.address} onChange={handleFranchiseChange} required></textarea>
              </div>
              <div className="form-group">
                <textarea name="message" placeholder="Your Message" rows="3" value={franchiseData.message} onChange={handleFranchiseChange} required></textarea>
              </div>
              <button type="submit" className="btn btn-accent w-100 flex-center" style={{ justifyContent: 'center' }}>
                <Send size={18} className="mr-2" /> Send Enquiry
              </button>
            </form>
          </div>

          {/* Student Enquiry */}
          <div className="glass contact-card enquiry-card">
            <div className="enquiry-card-header student-header">
              <GraduationCap size={22} />
              <h2>Student Enquiry</h2>
            </div>
            <p className="text-light text-center mb-4">Want to enroll your child? Fill in the details and we'll get back to you.</p>
            
            {studentStatus === 'success' && <div className="form-status success">Enquiry submitted successfully!</div>}
            {studentStatus === 'error' && <div className="form-status error">Failed to submit. Please try again.</div>}

            <form className="enquiry-form" onSubmit={handleStudentSubmit}>
              <div className="form-group">
                <input type="text" name="studentName" placeholder="Student Name" value={studentData.studentName} onChange={handleStudentChange} required />
              </div>
              <div className="form-group">
                <input type="number" name="studentAge" placeholder="Student Age" min="4" max="14" value={studentData.studentAge} onChange={handleStudentChange} required />
              </div>
              <div className="form-group">
                <input type="tel" name="studentPhone" placeholder="Phone Number" value={studentData.studentPhone} onChange={handleStudentChange} required />
              </div>
              <div className="form-group">
                <input type="text" name="city" placeholder="City" value={studentData.city} onChange={handleStudentChange} required />
              </div>
              <div className="form-group">
                <textarea name="studentAddress" placeholder="Student Address" rows="2" value={studentData.studentAddress} onChange={handleStudentChange} required></textarea>
              </div>
              <div className="form-group">
                <textarea name="message" placeholder="Your Message" rows="3" value={studentData.message} onChange={handleStudentChange}></textarea>
              </div>
              <button type="submit" className="btn btn-accent w-100 flex-center" style={{ justifyContent: 'center' }}>
                <Send size={18} className="mr-2" /> Send Enquiry
              </button>
            </form>
          </div>

        </div>

        {/* Master Franchise Details */}
        <div className="master-franchise-details glass mt-10 mx-auto" style={{ maxWidth: '1000px' }}>
          <h2 className="text-center" style={{ color: 'var(--primary-green-dark)' }}>Brainobrain Madurai</h2>
          <div className="mf-info-grid mt-10" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '24px', textAlign: 'center', alignItems: 'center' }}>
            <div className="mf-info-item flex-center flex-column">
              <img
                src="/images/contact-mascot.png"
                alt="Brainobrain Mascot"
                style={{ width: '140px', height: 'auto', objectFit: 'contain', marginBottom: '8px' }}
              />
            </div>
            <div className="mf-info-item flex-center flex-column">
              <div className="icon-wrapper green-bg mx-auto mb-4"><Phone /></div>
              <div>
                <h5>Phone</h5>
                <p><a href={`tel:${phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>{phone}</a></p>
              </div>
            </div>
            <div className="mf-info-item flex-center flex-column">
              <div className="icon-wrapper red-bg mx-auto mb-4"><Mail /></div>
              <div>
                <h5>Email</h5>
                <p><a href={`mailto:${email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{email}</a></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
