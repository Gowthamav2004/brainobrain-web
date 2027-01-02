import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin, Phone, Mail, Clock, Star, Share2, Heart, MessageCircle,
  Send, ExternalLink, ArrowLeft, CheckCircle2, Award, Calendar,
  Users, Sparkles, Navigation, Copy, Check, ChevronLeft, ChevronRight, Pause, Play
} from 'lucide-react';
import { getCenterById, centersData } from '../data/centersData';
import { API_URL } from '../config/api';
import './CenterDetails.css';

/** Strip hardcoded dummy reviews/posts — Netlify has no /api, so never seed from centersData feeds */
const withoutDummyFeeds = (c) => (c ? { ...c, reviews: [], socialPosts: [] } : c);

const centerSlugForStatic = (routeId) => {
  const local = getCenterById(routeId);
  const raw = String(local?.slug || routeId || 'madurai').toLowerCase().trim();
  return raw.replace(/^brainobrain-/, '');
};

const loadStaticLiveSnapshot = async (routeId) => {
  const slug = centerSlugForStatic(routeId);
  const urls = [`/data/${slug}-live.json`];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      if (data && (Array.isArray(data.reviews) || Array.isArray(data.socialPosts))) {
        return data;
      }
    } catch {
      /* try next */
    }
  }
  return null;
};

const CenterDetails = () => {
  const { id } = useParams();

  // Find center with live backend sync — never start with dummy feeds
  const [center, setCenter] = useState(() => withoutDummyFeeds(getCenterById(id) || centersData[0]));
  const [loadingCenter, setLoadingCenter] = useState(true);
  const [reviewsLive, setReviewsLive] = useState(false);

  // Interactive Social Feeds State
  const [socialFilter, setSocialFilter] = useState('all');
  const [postLikes, setPostLikes] = useState({});
  const [commentsOpen, setCommentsOpen] = useState({});
  const [postComments, setPostComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  // Interactive Reviews State — start empty; only show live Google-synced reviews
  const [reviews, setReviews] = useState([]);
  const [helpfulReviews, setHelpfulReviews] = useState({});
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    author: '',
    role: '',
    rating: 5,
    comment: ''
  });

  useEffect(() => {
    let cancelled = false;
    const localCenter = withoutDummyFeeds(getCenterById(id) || centersData[0]);
    setCenter(localCenter);

    const applySnapshot = (data) => {
      if (!data || cancelled) return;
      if (Array.isArray(data.reviews)) {
        setReviews(data.reviews);
        setReviewsLive(Boolean(data.live && data.reviews.length > 0));
      }
      setCenter((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ...(data.center || {}),
          rating: data.center?.rating ?? prev.rating,
          reviewCount: data.center?.reviewCount ?? data.center?.review_count ?? prev.reviewCount,
          socialPosts: Array.isArray(data.socialPosts) ? data.socialPosts : (prev.socialPosts || [])
        };
      });
    };

    fetch(`${API_URL}/api/centers/${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('no api'))))
      .then(async (data) => {
        if (cancelled) return;
        if (data && !data.error && data.id && !data.root) {
          const merged = {
            ...localCenter,
            ...data,
            social: { ...(localCenter?.social || {}), ...(data.social || {}) },
            socialPosts: Array.isArray(data.socialPosts) ? data.socialPosts : []
          };
          setCenter(merged);
          return;
        }
        // SPA/static host returned non-API payload — use snapshot
        applySnapshot(await loadStaticLiveSnapshot(id));
      })
      .catch(async () => {
        // Netlify / static host: use exported snapshot instead of dummy centersData feeds
        applySnapshot(await loadStaticLiveSnapshot(id));
      })
      .finally(() => {
        if (!cancelled) setLoadingCenter(false);
      });

    return () => { cancelled = true; };
  }, [id]);

  // UI helpers
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Horizontal multi-card strip (reviews)
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const autoPlayRef = useRef(autoPlay);
  const timerRef = useRef(null);
  const STRIP_STEP = 274; // card 260 + gap 14

  useEffect(() => { autoPlayRef.current = autoPlay; }, [autoPlay]);

  const allReviews = reviews || [];

  const goNext = useCallback(() => {
    if (allReviews.length === 0) return;
    setActiveReviewIndex((i) => (i + 1) % allReviews.length);
  }, [allReviews.length]);

  const goPrev = useCallback(() => {
    if (allReviews.length === 0) return;
    setActiveReviewIndex((i) => (i - 1 + allReviews.length) % allReviews.length);
  }, [allReviews.length]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoPlay && !reviewsPaused && allReviews.length > 1) {
      timerRef.current = setInterval(() => {
        if (autoPlayRef.current) goNext();
      }, 4000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [autoPlay, reviewsPaused, goNext, allReviews.length]);

  // Fetch live Google reviews & social posts — API when available, else static snapshot (Netlify)
  useEffect(() => {
    let cancelled = false;
    let usedApi = false;
    let snapshotTried = false;

    const applySnapshot = (data) => {
      if (!data || cancelled) return;
      if (Array.isArray(data.reviews) && data.reviews.length > 0) {
        setReviews(data.reviews);
        setReviewsLive(Boolean(data.live));
      }
      if (data.center && (data.center.rating || data.center.reviewCount || data.center.review_count)) {
        setCenter((prev) => prev ? {
          ...prev,
          rating: data.center.rating ?? prev.rating,
          reviewCount: data.center.reviewCount ?? data.center.review_count ?? prev.reviewCount
        } : prev);
      }
      if (Array.isArray(data.socialPosts)) {
        setCenter((prev) => prev ? { ...prev, socialPosts: data.socialPosts } : prev);
      }
    };

    const tryStaticOnce = async () => {
      if (snapshotTried || usedApi || cancelled) return;
      snapshotTried = true;
      const snap = await loadStaticLiveSnapshot(id);
      applySnapshot(snap);
    };

    const pollLiveData = (force = false) => {
      fetch(`${API_URL}/api/centers/${id}/live-reviews${force ? '?force=1' : ''}`)
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('no api'))))
        .then((data) => {
          if (cancelled) return;
          usedApi = true;
          if (data && Array.isArray(data.reviews)) {
            setReviews(data.reviews);
            setReviewsLive(Boolean(data.live && data.reviews.length > 0));
          }
          if (data && (data.rating || data.reviewCount)) {
            setCenter((prev) => prev ? {
              ...prev,
              rating: data.rating ?? prev.rating,
              reviewCount: data.reviewCount ?? prev.reviewCount
            } : prev);
          }
        })
        .catch(() => { tryStaticOnce(); });

      fetch(`${API_URL}/api/centers/${id}/social-posts`)
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('no api'))))
        .then((posts) => {
          if (cancelled) return;
          usedApi = true;
          if (Array.isArray(posts)) {
            setCenter((prev) => prev ? { ...prev, socialPosts: posts } : prev);
          }
        })
        .catch(() => { tryStaticOnce(); });
    };

    pollLiveData(true);
    const pollInterval = setInterval(() => {
      if (usedApi) pollLiveData(false);
    }, 20000);
    return () => {
      cancelled = true;
      clearInterval(pollInterval);
    };
  }, [id]);

  // Separate Instagram / Facebook moving landscape sliders (every post on this center ID)
  const instagramPosts = (center?.socialPosts || []).filter(p => String(p.platform || '').toLowerCase() === 'instagram');
  const facebookPosts = (center?.socialPosts || []).filter(p => String(p.platform || '').toLowerCase() === 'facebook');
  const [igIndex, setIgIndex] = useState(0);
  const [fbIndex, setFbIndex] = useState(0);
  const [igPaused, setIgPaused] = useState(false);
  const [fbPaused, setFbPaused] = useState(false);

  useEffect(() => {
    if (instagramPosts.length <= 1 || igPaused) return undefined;
    const t = setInterval(() => setIgIndex(i => (i + 1) % instagramPosts.length), 4000);
    return () => clearInterval(t);
  }, [instagramPosts.length, igPaused]);

  useEffect(() => {
    if (facebookPosts.length <= 1 || fbPaused) return undefined;
    const t = setInterval(() => setFbIndex(i => (i + 1) % facebookPosts.length), 4500);
    return () => clearInterval(t);
  }, [facebookPosts.length, fbPaused]);

  // Scroll to top only when route center id changes
  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveReviewIndex(0);
  }, [id]);

  // Initialize interactive post state when feeds change — never seed dummy reviews
  useEffect(() => {
    const initialLikes = {};
    const initialComments = {};
    if (center && Array.isArray(center.socialPosts)) {
      center.socialPosts.forEach((post) => {
        initialLikes[post.id] = { liked: false, count: post.likes || 0 };
        initialComments[post.id] = [
          { author: 'Sangeetha R', text: 'Amazing dedication by the trainers! Truly inspiring.' },
          { author: 'Kishore Kumar', text: 'Proud of all Brainobrain kids! 👏' }
        ];
      });
    }
    setPostLikes(initialLikes);
    setPostComments(initialComments);
  }, [center?.id, center?.socialPosts]);

  // Handle post like toggle
  const toggleLike = (postId) => {
    setPostLikes(prev => {
      const current = prev[postId] || { liked: false, count: 0 };
      const newLiked = !current.liked;
      return {
        ...prev,
        [postId]: {
          liked: newLiked,
          count: newLiked ? current.count + 1 : current.count - 1
        }
      };
    });
  };

  // Toggle comments box
  const toggleComments = (postId) => {
    setCommentsOpen(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  // Add a new comment to post
  const handleAddComment = (postId, e) => {
    e.preventDefault();
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    setPostComments(prev => ({
      ...prev,
      [postId]: [
        ...(prev[postId] || []),
        { author: "Visitor", text }
      ]
    }));

    setCommentInputs(prev => ({
      ...prev,
      [postId]: ''
    }));
  };

  // Handle review helpful click (persists to backend when stored in DB)
  const toggleHelpful = (reviewId) => {
    const nextLiked = !helpfulReviews[reviewId];
    setHelpfulReviews(prev => ({
      ...prev,
      [reviewId]: nextLiked
    }));
    if (typeof reviewId === 'number') {
      fetch(`${API_URL}/api/centers/${id}/reviews/${reviewId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ liked: nextLiked })
      }).catch(() => {});
    }
  };

  // Handle new review submission — saves to SQLite and immediately prepends to the live slider
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.author.trim() || !newReview.comment.trim()) return;

    const payload = {
      author: newReview.author.trim(),
      role: newReview.role.trim() || "Parent",
      rating: newReview.rating,
      comment: newReview.comment.trim()
    };

    try {
      const resp = await fetch(`${API_URL}/api/centers/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (resp.ok && data?.review) {
        setReviews(prev => [data.review, ...prev]);
        setActiveReviewIndex(0);
        setNewReview({ author: '', role: '', rating: 5, comment: '' });
        setShowReviewForm(false);
        return;
      }
    } catch (err) {
      console.error('Error saving review to backend:', err);
    }

    // Fallback to local state if backend request fails
    const createdReview = {
      id: `local-${Date.now()}`,
      ...payload,
      date: "Just now",
      avatarBg: "#04724d",
      likes: 1,
      verified: true
    };
    setReviews(prev => [createdReview, ...prev]);
    setActiveReviewIndex(0);
    setNewReview({ author: '', role: '', rating: 5, comment: '' });
    setShowReviewForm(false);
  };

  // Copy address to clipboard
  const handleCopyAddress = () => {
    navigator.clipboard.writeText(center.address);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  // Share post to WhatsApp
  const handleShareToWhatsApp = (post) => {
    const text = encodeURIComponent(`Check out this update from ${center.name}: "${post.caption}" - Read more at Brainobrain!`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  // Filter posts
  const filteredPosts = center.socialPosts ? center.socialPosts.filter(post => {
    if (socialFilter === 'all') return true;
    return post.platform === socialFilter;
  }) : [];

  return (
    <div className="center-details-page animate-fade-in">

      {/* ─── Sticky Sub-Nav / Breadcrumb ─── */}
      <div className="center-nav-bar">
        <div className="container">
          <div className="center-nav-inner">
            <Link to="/franchising" className="back-link">
              <ArrowLeft size={18} />
              <span>Back to All Centers</span>
            </Link>

            <div className="center-quick-tags">
              <span className="tag-badge tag-verified">
                <CheckCircle2 size={15} /> Official Verified Center
              </span>
              <span className="tag-badge tag-rating">
                <Star size={14} fill="#f59e0b" color="#f59e0b" />{' '}
                {Number(center.reviewCount ?? 0) > 0
                  ? `${Number(center.rating ?? 0).toFixed(1)} / 5.0 (${center.reviewCount}+ Google Reviews)`
                  : 'New Center · No Google Reviews Yet'}
              </span>
              <span className="tag-badge tag-status">
                <Clock size={14} /> {center.status || "Opens 9 AM"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Hero Section ─── */}
      <section className="center-hero">
        <div className="container">
          <div className="center-hero-content">
            <h1 className="center-hero-title" style={{ color: '#ffffff' }}>
              {center?.name || 'Brainobrain Madurai'}
            </h1>
            <p className="center-hero-tagline">{center?.tagline || 'Regional Center of Excellence & Skill Development'}</p>

            <div className="center-hero-address">
              <MapPin size={20} style={{ flexShrink: 0, marginTop: '3px', color: '#f87171' }} />
              <span>{center?.address || 'Madurai, Tamil Nadu'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Social Media Connect Strip ─── */}
      <section className="social-connect-strip">
        <div className="container">
          <div className="social-cards-grid">
            {/* 1. Google Business */}
            <a href={center?.googleReviewLink || '#'} target="_blank" rel="noopener noreferrer" className="social-connect-card">
              <div className="social-card-icon icon-google">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.053 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
                </svg>
              </div>
              <div className="social-card-info">
                <h4>Google Business</h4>
                <p>
                  {Number(center?.reviewCount ?? 0) > 0
                    ? `${center?.rating ?? 0} ⭐ (${center.reviewCount}+ Reviews)`
                    : 'No reviews yet'}
                </p>
                <span className="social-card-action">View Reviews <ExternalLink size={13} /></span>
              </div>
            </a>

            {/* 2. Instagram */}
            <a href={center?.social?.instagram || '#'} target="_blank" rel="noopener noreferrer" className="social-connect-card">
              <div className="social-card-icon icon-instagram">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </div>
              <div className="social-card-info">
                <h4>Instagram</h4>
                <p>{center?.social?.instagramHandle || '@brainobrain'} ({center?.social?.followers || 'Follow'})</p>
                <span className="social-card-action">Follow Profile <ExternalLink size={13} /></span>
              </div>
            </a>

            {/* 3. Facebook */}
            <a href={center?.social?.facebook || '#'} target="_blank" rel="noopener noreferrer" className="social-connect-card">
              <div className="social-card-icon icon-facebook">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </div>
              <div className="social-card-info">
                <h4>Facebook</h4>
                <p>{center?.social?.facebookHandle || 'Brainobrain'} ({center?.social?.facebookLikes || 'Like'})</p>
                <span className="social-card-action">Visit Page <ExternalLink size={13} /></span>
              </div>
            </a>

            {/* 4. YouTube */}
            <a href={center?.social?.youtube || center?.youtube_url || '#'} target="_blank" rel="noopener noreferrer" className="social-connect-card">
              <div className="social-card-icon icon-youtube">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </div>
              <div className="social-card-info">
                <h4>YouTube</h4>
                <p>{center?.social?.youtubeHandle || center?.youtube_handle || 'Videos & Updates'}</p>
                <span className="social-card-action">Watch Channel <ExternalLink size={13} /></span>
              </div>
            </a>

            {/* 5. WhatsApp */}
            <a href={center?.social?.whatsapp || (center?.whatsapp ? `https://wa.me/${center.whatsapp}` : '#')} target="_blank" rel="noopener noreferrer" className="social-connect-card">
              <div className="social-card-icon icon-whatsapp">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </div>
              <div className="social-card-info">
                <h4>WhatsApp Chat</h4>
                <p>Instant Demo & Inquiry</p>
                <span className="social-card-action">Message Now <ExternalLink size={13} /></span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ─── Main Two-Column Layout ─── */}
      <div className="container center-content-section">
        <div className="center-layout-grid">

          {/* ════════ LEFT COLUMN ════════ */}
          <div className="center-main-col">

            {/* 1. About Center Card */}
            <div className="details-card">
              <div className="card-heading-group">
                <div className="card-heading-title">
                  <Sparkles size={24} color="var(--primary-green)" />
                  <span>About This Center</span>
                </div>
                {(center.headTrainer || center.head_trainer) && (
                  <span className="tag-badge tag-verified">
                    <Award size={14} /> Head: {center.headTrainer || center.head_trainer}
                  </span>
                )}
              </div>

              <p style={{ fontSize: '1.05rem', lineHeight: '1.7', color: '#334155', marginBottom: '25px' }}>
                {center.about}
              </p>

              <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '15px' }}>
                Center Facilities & Highlights
              </h4>
              <div className="features-grid">
                {center.highlights && center.highlights.map((feat, idx) => (
                  <div key={idx} className="feature-pill">
                    <CheckCircle2 size={16} color="var(--primary-green)" style={{ flexShrink: 0 }} />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

            </div>

            {/* 2. Google Business Reviews Section */}
            <div className="google-reviews-card" id="reviews">
              <div className="card-heading-group">
                <div className="card-heading-title">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="#4285F4">
                    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.053 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
                  </svg>
                  <span>Google Business Reviews</span>
                </div>
                <div className="google-review-actions">
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="btn-write-review"
                  >
                    <Star size={16} /> Write a Review
                  </button>
                  <a
                    href={center?.googleReviewLink || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-google-review"
                  >
                    <span>View on Google</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>

              {/* Rating score banner */}
              <div className="google-rating-summary">
                <div className="score-display">
                  <div className="big-rating-number">
                    {Number(center?.reviewCount ?? 0) > 0
                      ? Number(center?.rating ?? 0).toFixed(1)
                      : '0.0'}
                  </div>
                  <div>
                    <div className="stars-row">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={20}
                          fill={Number(center?.reviewCount ?? 0) > 0 ? '#f59e0b' : 'none'}
                          color={Number(center?.reviewCount ?? 0) > 0 ? '#f59e0b' : '#cbd5e1'}
                        />
                      ))}
                    </div>
                    <div className="score-caption">
                      {Number(center?.reviewCount ?? 0) > 0 ? (
                        <>Based on <strong>{center.reviewCount}+ Google Business</strong> verified ratings</>
                      ) : (
                        <>No Google Business reviews yet</>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.9rem', color: '#64748b', textAlign: 'right' }}>
                  <div style={{ fontWeight: '600', color: '#04724d' }}>100% Recommended by Parents</div>
                  <div>{center?.district || 'Tamil Nadu'} & Surrounding Areas</div>
                </div>
              </div>

              {/* Interactive Write Review Form */}
              {showReviewForm && (
                <form onSubmit={handleSubmitReview} className="write-review-box">
                  <h4>Share Your Experience at {center?.name || 'Brainobrain'}</h4>

                  <div className="star-picker">
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#475569', alignSelf: 'center', marginRight: '5px' }}>
                      Rating:
                    </span>
                    {[1, 2, 3, 4, 5].map(s => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setNewReview({ ...newReview, rating: s })}
                        className={`star-btn ${newReview.rating >= s ? 'active' : ''}`}
                      >
                        <Star size={24} fill={newReview.rating >= s ? '#f59e0b' : 'none'} />
                      </button>
                    ))}
                  </div>

                  <div className="review-input-group">
                    <input
                      type="text"
                      placeholder="Your Name (e.g. Priya Senthil)"
                      value={newReview.author}
                      onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                      required
                    />
                  </div>

                  <div className="review-input-group">
                    <input
                      type="text"
                      placeholder="Your Relationship (e.g. Parent of Kavin, Level 3)"
                      value={newReview.role}
                      onChange={(e) => setNewReview({ ...newReview, role: e.target.value })}
                    />
                  </div>

                  <div className="review-input-group">
                    <textarea
                      rows="3"
                      placeholder="Write your review about the teachers, curriculum, and your child's progress..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      required
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      style={{ padding: '8px 16px', background: '#e2e8f0', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-write-review"
                      style={{ padding: '8px 20px' }}
                    >
                      Post Review
                    </button>
                  </div>
                </form>
              )}

              {/* Live Parent Reviews — Horizontal multi-card strip */}
              <div className="reviews-slider-section">
                <div className="reviews-slider-header">
                  <div>
                    <h4 className="reviews-slider-title">Live Parent Reviews</h4>
                    <p className="reviews-slider-subtitle">
                      {reviewsLive && allReviews.length > 0
                        ? `${allReviews.length} synced reviews · ${center?.reviewCount ?? allReviews.length}+ on Google`
                        : Number(center?.reviewCount ?? 0) > 0
                          ? `Live Google rating ${Number(center?.rating ?? 0).toFixed(1)} ★ · ${center.reviewCount}+ reviews`
                          : 'No Google reviews yet for this center'}
                    </p>
                  </div>
                  {allReviews.length > 1 && (
                    <div className="reviews-slider-controls">
                      <button type="button" className="slider-nav-btn" onClick={goPrev} aria-label="Previous review"><ChevronLeft size={18} /></button>
                      <button
                        type="button"
                        className={`slider-play-btn ${autoPlay && !reviewsPaused ? 'playing' : ''}`}
                        onClick={() => setAutoPlay(!autoPlay)}
                        aria-label={autoPlay ? 'Pause' : 'Play'}
                      >
                        {autoPlay ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                      <button type="button" className="slider-nav-btn" onClick={goNext} aria-label="Next review"><ChevronRight size={18} /></button>
                    </div>
                  )}
                </div>

                {allReviews.length === 0 ? (
                  <div className="details-card" style={{ textAlign: 'center', border: 'none', padding: '28px 20px' }}>
                    <p style={{ marginBottom: '12px', color: '#475569' }}>
                      {Number(center?.reviewCount ?? 0) > 0
                        ? 'Live review text is waiting on Google Business Profile API quota. Rating and total count above are live from Google Places.'
                        : 'No Google reviews yet for this center. Be the first parent to share your feedback!'}
                    </p>
                    <a
                      href={center?.googleReviewLink || `https://www.google.com/maps/place/?q=place_id:${center?.google_place_id || 'ChIJ1xUjZ-vFADsR-whq98iBCCY'}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      Read live reviews on Google
                    </a>
                  </div>
                ) : (
                  <div
                    className="hstrip"
                    onMouseEnter={() => setReviewsPaused(true)}
                    onMouseLeave={() => setReviewsPaused(false)}
                  >
                    <div className="hstrip-viewport">
                      <div
                        className="hstrip-track"
                        style={{ transform: `translateX(-${activeReviewIndex * STRIP_STEP}px)` }}
                      >
                        {allReviews.map((rev, idx) => {
                          const author = rev.author || rev.author_name || 'Verified Parent';
                          const initial = (author.trim().charAt(0) || 'P').toUpperCase();
                          const ratingCount = Math.max(1, Math.min(5, Math.round(Number(rev.rating) || 5)));
                          const comment = rev.comment || rev.review_text || '';
                          const dateStr = rev.date || rev.published_at || 'Recently';
                          const role = rev.role || 'Parent';
                          return (
                            <article key={rev.id || idx} className="hstrip-card review-hcard">
                              <div className="hstrip-card-top">
                                <div className="reviewer-avatar" style={{ backgroundColor: rev.avatarBg || rev.avatar_bg || '#04724d' }}>
                                  {initial}
                                </div>
                                <div className="reviewer-info">
                                  <h4>
                                    {author}
                                    {(rev.verified || rev.is_verified) && <CheckCircle2 size={13} color="#04724d" />}
                                  </h4>
                                  <span className="reviewer-role">{role}</span>
                                </div>
                              </div>
                              <div className="stars-row">
                                {[...Array(ratingCount)].map((_, i) => (
                                  <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" />
                                ))}
                              </div>
                              {comment && <p className="review-comment hstrip-text">"{comment}"</p>}
                              <div className="hstrip-card-foot">
                                <span className="review-date">{dateStr}</span>
                                <button
                                  type="button"
                                  onClick={() => toggleHelpful(rev.id || idx)}
                                  className={`btn-helpful ${helpfulReviews[rev.id || idx] ? 'active' : ''}`}
                                >
                                  👍 {(rev.likes || 0) + (helpfulReviews[rev.id || idx] ? 1 : 0)}
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Google Business Direct Action Callout */}
              <div style={{
                marginTop: '24px',
                padding: '20px 24px',
                background: '#f8fafc',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <div className="stars-row" style={{ display: 'inline-flex' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />
                      ))}
                    </div>
                    <span style={{ fontWeight: '700', color: '#1e293b', fontSize: '1rem' }}>
                      {Number(center?.reviewCount ?? 0) > 0
                        ? `${Number(center?.rating ?? 0).toFixed(1)} / 5.0 Rating`
                        : 'No Reviews Yet'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                    {Number(center?.reviewCount ?? 0) > 0 ? (
                      <>Showing verified parent reviews. Explore all <strong>{center.reviewCount}+ authentic testimonials</strong> on Google Maps.</>
                    ) : (
                      <>Be the first parent to share a review for this center on Google Maps.</>
                    )}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <a
                    href={center?.googleReviewLink || `https://www.google.com/maps/place/?q=place_id:${center?.google_place_id || 'ChIJ1xUjZ-vFADsR-whq98iBCCY'}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 22px', borderRadius: '30px', fontWeight: '600', fontSize: '0.9rem' }}
                  >
                    <ExternalLink size={16} />{' '}
                    {Number(center?.reviewCount ?? 0) > 0
                      ? `Read All ${center.reviewCount} Reviews on Google`
                      : 'View on Google Maps'}
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(true)}
                    className="btn btn-outline"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 22px', borderRadius: '30px', fontWeight: '600', fontSize: '0.9rem' }}
                  >
                    <Star size={16} /> Write a Review
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* ════════ RIGHT COLUMN (Sidebar) ════════ */}
          <div className="center-sidebar-col">

            {/* Office Hours Card */}
            <div className="sidebar-card">
              <h3 className="sidebar-title">
                <Clock size={20} color="var(--primary-green)" />
                <span>Office Hours</span>
              </h3>

              <div className="hours-table">
                <div className="hours-row">
                  <span className="hours-day">Monday - Friday</span>
                  <span className="hours-time">9:00 AM - 7:00 PM</span>
                </div>
                <div className="hours-row">
                  <span className="hours-day">Saturday</span>
                  <span className="hours-time">9:00 AM - 7:00 PM</span>
                </div>
                <div className="hours-row">
                  <span className="hours-day">Sunday</span>
                  <span className="hours-time">9:00 AM - 1:00 PM</span>
                </div>
              </div>

              <div style={{ marginTop: '15px', padding: '12px', background: '#ecfdf5', borderRadius: '10px', fontSize: '0.85rem', color: '#04724d', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>Center is currently <strong>Open & Welcoming Visitors</strong></span>
              </div>
            </div>

            {/* Location & Map Card */}
            <div className="sidebar-card">
              <h3 className="sidebar-title">
                <MapPin size={20} color="var(--primary-red)" />
                <span>Center Location</span>
              </h3>

              <p style={{ fontSize: '0.95rem', color: '#334155', lineHeight: '1.5', marginBottom: '12px' }}>
                {center?.address || 'Tamil Nadu'}
              </p>

              <button
                onClick={handleCopyAddress}
                style={{
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  borderRadius: '20px',
                  padding: '6px 14px',
                  fontSize: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  marginBottom: '15px'
                }}
              >
                {copiedAddress ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                <span>{copiedAddress ? 'Address Copied!' : 'Copy Full Address'}</span>
              </button>

              <div className="sidebar-map-box">
                <iframe
                  title="Center Location Map"
                  src={(() => {
                    const extractEmbedUrl = (val) => {
                      if (!val || typeof val !== 'string') return '';
                      const trimmed = val.trim();
                      if (!trimmed) return '';
                      const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
                      const candidate = srcMatch ? srcMatch[1].trim() : trimmed;
                      return /^https?:\/\//i.test(candidate) ? candidate : '';
                    };
                    return extractEmbedUrl(center?.map_embed_url)
                      || extractEmbedUrl(center?.mapEmbed)
                      || `https://maps.google.com/maps?q=${encodeURIComponent((center?.address || center?.name || 'Madurai') + ', Tamil Nadu')}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
                  })()}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                ></iframe>
              </div>

              <a
                href={center?.mapLink || center?.map_link || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent w-100"
                style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', width: '100%' }}
              >
                <Navigation size={17} />
                <span>Get Driving Directions</span>
              </a>
            </div>

            {/* Contact Details Card */}
            <div className="sidebar-card">
              <h3 className="sidebar-title">
                <Phone size={19} color="var(--primary-green)" />
                <span>Direct Contact</span>
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <a
                  href={`tel:${center?.phone || '9600001300'}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#1e293b', fontSize: '0.95rem', fontWeight: '600' }}
                >
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#ecfdf5', color: '#04724d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Phone size={16} />
                  </div>
                  <span>{center?.phone || center?.phoneDisplay || '9600001300'}</span>
                </a>

                <a
                  href={`mailto:${center?.email || 'brainobrainmadurai@gmail.com'}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#1e293b', fontSize: '0.95rem' }}
                >
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#fef2f2', color: '#d32f2f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={16} />
                  </div>
                  <span>{center?.email || 'brainobrainmadurai@gmail.com'}</span>
                </a>
              </div>

              <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
                <button
                  onClick={() => window.dispatchEvent(new Event('openFranchiseModal'))}
                  className="btn btn-outline"
                  style={{ width: '100%', fontSize: '0.88rem', padding: '10px 18px' }}
                >
                  Enquire for Franchise in this Area
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Social feeds full-width under About + sidebar so map/phone stay visible */}
        <div className="center-social-feeds">
          {[
            {
              id: 'instagram-feed',
              title: 'Instagram Posts',
              iconColor: '#E1306C',
              posts: instagramPosts,
              activeIndex: igIndex,
              setActiveIndex: setIgIndex,
              isPaused: igPaused,
              setIsPaused: setIgPaused,
              handle: center?.instagram_handle || center?.social?.instagramHandle || '@the._gowthxm',
              profileUrl: center?.instagram_url || center?.social?.instagram || 'https://www.instagram.com/the._gowthxm/',
              platformLabel: 'Instagram',
              marginTop: 0
            },
            {
              id: 'facebook-feed',
              title: 'Facebook Posts',
              iconColor: '#1877F2',
              posts: facebookPosts,
              activeIndex: fbIndex,
              setActiveIndex: setFbIndex,
              isPaused: fbPaused,
              setIsPaused: setFbPaused,
              handle: center?.social?.facebookHandle || 'Brainobrain Madurai',
              profileUrl: center?.social?.facebook || '#',
              platformLabel: 'Facebook',
              marginTop: '24px'
            }
          ].map((feed) => {
            const safeIndex = feed.posts.length > 0 ? feed.activeIndex % feed.posts.length : 0;
            return (
              <div
                className="social-feed-section"
                id={feed.id}
                key={feed.id}
                style={feed.marginTop ? { marginTop: feed.marginTop } : undefined}
              >
                <div className="card-heading-group">
                  <div className="card-heading-title">
                    <Share2 size={22} color={feed.iconColor} />
                    <span>{feed.title}</span>
                    {feed.posts.length > 0 && (
                      <span className="social-count-pill">{feed.posts.length} {feed.posts.length === 1 ? 'Post' : 'Posts'}</span>
                    )}
                  </div>
                  {feed.posts.length > 1 && (
                    <div className="social-slider-controls">
                      <button
                        type="button"
                        className="slider-nav-btn"
                        onClick={() => feed.setActiveIndex((safeIndex - 1 + feed.posts.length) % feed.posts.length)}
                        aria-label={`Previous ${feed.platformLabel} post`}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        className={`slider-play-btn ${!feed.isPaused ? 'playing' : ''}`}
                        onClick={() => feed.setIsPaused(!feed.isPaused)}
                        aria-label={feed.isPaused ? 'Play' : 'Pause'}
                      >
                        {feed.isPaused ? <Play size={13} /> : <Pause size={13} />}
                      </button>
                      <button
                        type="button"
                        className="slider-nav-btn"
                        onClick={() => feed.setActiveIndex((safeIndex + 1) % feed.posts.length)}
                        aria-label={`Next ${feed.platformLabel} post`}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {feed.posts.length === 0 ? (
                  <div className="details-card" style={{ textAlign: 'center', border: 'none' }}>
                    <p>No {feed.platformLabel} posts synced yet. Connect posts in admin or visit the {feed.platformLabel} profile.</p>
                    <a href={feed.profileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                      Open {feed.platformLabel}
                    </a>
                  </div>
                ) : (
                  <div
                    className="hstrip"
                    onMouseEnter={() => feed.setIsPaused(true)}
                    onMouseLeave={() => feed.setIsPaused(false)}
                  >
                    <div className="hstrip-viewport">
                      <div
                        className="hstrip-track"
                        style={{ transform: `translateX(-${safeIndex * STRIP_STEP}px)` }}
                      >
                        {feed.posts.map((post, idx) => (
                          <article className="hstrip-card post-hcard" key={post.id || idx}>
                            <div className="post-hcard-media">
                              <img
                                src={post.image || post.image_url}
                                alt={`${feed.platformLabel} post`}
                                loading="lazy"
                              />
                            </div>
                            <div className="post-hcard-body">
                              <span className="post-hcard-code">{feed.handle}</span>
                              <p className="post-hcard-caption">
                                {(post.caption || '').trim() || feed.platformLabel}
                              </p>
                              <a
                                href={post.url || post.post_url || feed.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="post-view-link"
                              >
                                View <ExternalLink size={12} />
                              </a>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default CenterDetails;
