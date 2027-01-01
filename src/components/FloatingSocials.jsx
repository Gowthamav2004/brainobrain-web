import React from 'react';
import { useContent } from '../context/ContentContext';
import './FloatingSocials.css';

const MiniProfileCard = ({ type, handle, contact, followers, likes }) => {
  let ringClass = "mini-profile-story-ring ring-" + type;
  
  let stats = null;
  if (type === 'instagram') {
    stats = (
      <div className="mini-profile-stats">
        <span><strong>{followers || '744+'}</strong> followers</span>
      </div>
    );
  } else if (type === 'facebook') {
    stats = (
      <div className="mini-profile-stats">
        <span><strong>{likes || '1.2K+'}</strong> Likes</span>
      </div>
    );
  } else if (type === 'whatsapp') {
    stats = (
      <div className="mini-profile-stats">
        <span style={{ color: '#25D366' }}>Official Business Account</span>
      </div>
    );
  } else if (type === 'gmail') {
    stats = (
      <div className="mini-profile-stats">
        <span style={{ color: '#EA4335' }}>Official Email Support</span>
      </div>
    );
  }

  return (
    <div className="mini-profile-card">
      <div className="mini-profile-avatar-container">
        <div className={ringClass}>
          <img src="/logo.png" alt="Profile" className="mini-profile-avatar" />
        </div>
      </div>
      <div className="mini-profile-info">
        <div className="mini-profile-handle">{handle}</div>
        {stats}
        <div className="mini-profile-bio">
          <div className="bio-name">
            <span style={{ color: '#4ade80' }}>Brainobrain</span> <span style={{ color: '#f87171' }}>Madurai</span>
          </div>
          <div className="bio-location">Madurai, Tamil Nadu, India</div>
          <div className="bio-contact">{contact}</div>
          <span className="bio-link">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
            www.brainobrain.com
          </span>
        </div>
      </div>
    </div>
  );
};

const FloatingSocials = () => {
  const { settings } = useContent();

  const phone = settings?.phone || '9600001300';
  const whatsappNumber = settings?.whatsapp || '919600001300';
  const whatsappUrl = settings?.whatsapp_chat_url || `https://wa.me/${whatsappNumber}`;
  const instagramUrl = settings?.instagram_url || 'https://www.instagram.com/brainobrain_madurai/?hl=en';
  const instagramHandle = settings?.instagram_handle || '@brainobrain_madurai';
  const instagramFollowers = settings?.instagram_followers || '744+';
  const facebookUrl = settings?.facebook_url || 'https://www.facebook.com/brainobrainmadurai';
  const facebookHandle = settings?.facebook_handle || 'Brainobrain Madurai';
  const facebookLikes = settings?.facebook_likes || '1.2K+';
  const email = settings?.email || 'brainobrainmadurai@gmail.com';

  return (
    <div className="floating-socials">
      <a href={whatsappUrl} className="social-icon whatsapp" target="_blank" rel="noopener noreferrer" title="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
        <MiniProfileCard type="whatsapp" handle={`+${whatsappNumber}`} contact="WhatsApp Chat" />
      </a>
      <a href={instagramUrl} className="social-icon instagram" target="_blank" rel="noopener noreferrer" title="Follow on Instagram">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
        </svg>
        <MiniProfileCard type="instagram" handle={instagramHandle} contact={phone} followers={instagramFollowers} />
      </a>
      <a href={facebookUrl} className="social-icon facebook" target="_blank" rel="noopener noreferrer" title="Follow on Facebook">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
        <MiniProfileCard type="facebook" handle={facebookHandle} contact={phone} likes={facebookLikes} />
      </a>
      <a href={`mailto:${email}`} className="social-icon gmail" target="_blank" rel="noopener noreferrer" title="Email Us">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"/>
        </svg>
        <MiniProfileCard type="gmail" handle={email} contact={email} />
      </a>
    </div>
  );
};

export default FloatingSocials;
