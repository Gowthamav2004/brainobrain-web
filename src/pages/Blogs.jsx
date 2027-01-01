import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, X } from 'lucide-react';
import { blogsCatalog } from '../data/blogsData';
import { API_URL, resolveAssetUrl } from '../config/api';
import './Blogs.css';

const Blogs = () => {
  const [blogs, setBlogs] = useState(blogsCatalog);
  const [selectedBlog, setSelectedBlog] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/blogs`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setBlogs(data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="page-container blogs-page animate-fade-in">
      <div
        className="about-hero"
        style={{
          background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)',
          padding: '100px 20px 80px',
          borderBottomLeftRadius: '50px',
          borderBottomRightRadius: '50px'
        }}
      >
        <div className="container text-center">
          <h1 className="hero-title text-white">BLOGS</h1>
          <p className="hero-subtitle text-white mt-10">
            Articles, child psychology tips, mental arithmetic insights, and success stories.
          </p>
        </div>
      </div>

      <div className="container section-padding">
        <div className="blogs-cards-grid">
          {blogs.map((post) => (
            <article key={post.id} className="blog-story-card">
              <div className="blog-story-img-wrap">
                <img
                  src={resolveAssetUrl(post.cover_image_url || '/carousel_2.jpg')}
                  alt={post.title}
                  loading="lazy"
                />
              </div>
              <div className="blog-story-body">
                <div className="blog-story-meta">
                  <Calendar size={14} />
                  <span>{post.created_at ? new Date(post.created_at).toLocaleDateString() : 'Featured'}</span>
                  {post.center_name && (
                    <>
                      <span>•</span>
                      <MapPin size={14} />
                      <span>{post.center_name}</span>
                    </>
                  )}
                </div>
                <h2 className="blog-story-title">{post.title}</h2>
                <p className="blog-story-excerpt">{post.excerpt}</p>
                <button
                  type="button"
                  className="blog-readmore-btn"
                  onClick={() => setSelectedBlog(post)}
                >
                  READ MORE
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedBlog && (
        <div className="blog-modal-overlay" onClick={() => setSelectedBlog(null)}>
          <div className="blog-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="blog-modal-close"
              onClick={() => setSelectedBlog(null)}
              aria-label="Close article"
            >
              <X size={20} />
            </button>
            {selectedBlog.cover_image_url && (
              <img
                src={resolveAssetUrl(selectedBlog.cover_image_url)}
                alt={selectedBlog.title}
                className="blog-modal-cover"
              />
            )}
            <div className="blog-modal-content">
              <div className="blog-story-meta">
                <Calendar size={14} />
                <span>{selectedBlog.created_at ? new Date(selectedBlog.created_at).toLocaleDateString() : 'Featured'}</span>
                {selectedBlog.center_name && (
                  <>
                    <span>•</span>
                    <MapPin size={14} />
                    <span>{selectedBlog.center_name}</span>
                  </>
                )}
              </div>
              <h2>{selectedBlog.title}</h2>
              <p>{selectedBlog.body_html || selectedBlog.content || selectedBlog.excerpt}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blogs;
