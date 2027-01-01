import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Star,
  Calculator, Brain, GraduationCap, Award, BookOpen, Lightbulb, Users, X
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { awardsCatalog } from '../data/awardsData';
import { blogsCatalog } from '../data/blogsData';
import { API_URL, resolveAssetUrl } from '../config/api';
import {
  homeCourseCards,
  eminentPersonalities,
  studentTestimonials,
  globalCountries
} from '../data/homeShowcaseData';
import './Home.css';
import AnimatedStat from '../components/AnimatedStat';
import TransparentMascotVideo from '../components/TransparentMascotVideo';

const whyBrainobrainPoints = [
  'International Concept',
  "World's Latest Kids-Friendly Syllabus text",
  'Child Centric Course Modules',
  'Stringent Quality Policies',
  'Competent, Trained, Certified & Committed Instructors',
  'Quality Assessment through Regional, National & International Competitions',
  'Additional Training in Neuro Linguistic Programming (NLP).'
];

const fallbackHomeFaqs = [
  {
    question: "What is the ideal age for a child to join Brainobrain?",
    answer: "We have two categories. 'LittleBobs' is for children aged 4 to 6 years. 'Brainobrain Abacus' is for children aged 7 to 14 years."
  },
  {
    question: "How does Brainobrain improve math and concentration?",
    answer: "Brainobrain trains children to use both sides of their brains simultaneously through Abacus mental arithmetic and VAK learning, boosting focus, speed, and memory."
  },
  {
    question: "What is the batch size and duration of classes?",
    answer: "LittleBobs has 6 modules of 3 months each (about 10 kids per batch) and Brainobrain Abacus has 10 levels of 3 months each (up to 15 kids per batch), with 2-hour weekly sessions."
  },
  {
    question: "How do I start a Brainobrain franchise center?",
    answer: "Visit our Franchising page or submit a Franchisee Enquiry on the Contact Us page, and our regional team will guide you through eligibility, training, and setup."
  },
  {
    question: "Are certificates provided upon completing levels?",
    answer: "Yes. Children receive Brainobrain international certification after successful completion of each module/level assessment."
  }
];

const Home = () => {
  const { content, settings } = useContent();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [awardPage, setAwardPage] = useState(0);
  const [eminentIndex, setEminentIndex] = useState(0);
  const [expandedEminent, setExpandedEminent] = useState({});
  const [testimonialPage, setTestimonialPage] = useState(0);
  const [playVideo, setPlayVideo] = useState(false);
  const [selectedHomeBlog, setSelectedHomeBlog] = useState(null);
  const [awards, setAwards] = useState(awardsCatalog);
  const [eminentList, setEminentList] = useState(eminentPersonalities);
  const [testimonialsList, setTestimonialsList] = useState(studentTestimonials);
  const [homeBlogs, setHomeBlogs] = useState(blogsCatalog);
  const [faqs, setFaqs] = useState(fallbackHomeFaqs);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const fetchAllHomeData = async () => {
      const endpoints = [
        fetch(`${API_URL}/api/faqs`).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${API_URL}/api/awards`).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${API_URL}/api/eminent-personalities`).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${API_URL}/api/student-testimonials`).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${API_URL}/api/blogs`).then(r => r.ok ? r.json() : null).catch(() => null)
      ];
      const [faqData, awardData, eminentData, testData, blogData] = await Promise.all(endpoints);

      if (Array.isArray(faqData) && faqData.length > 0) setFaqs(faqData);
      if (Array.isArray(awardData) && awardData.length > 0) {
        setAwards(awardData.map(a => ({
          ...a,
          image: a.image_url || a.image || '/logo.png',
          date: a.award_date || a.date || ''
        })));
      }
      if (Array.isArray(eminentData) && eminentData.length > 0) {
        setEminentList(eminentData.map(p => ({
          ...p,
          image: p.image_url || p.image || '/logo.png'
        })));
      }
      if (Array.isArray(testData) && testData.length > 0) {
        setTestimonialsList(testData.map(t => ({
          ...t,
          avatar: t.avatar_url || t.avatar || '/logo.png'
        })));
      }
      if (Array.isArray(blogData) && blogData.length > 0) {
        setHomeBlogs(blogData.map(b => ({
          ...b,
          cover_image_url: b.cover_image_url || '/carousel_2.jpg',
          content: b.body_html || b.content || b.excerpt || ''
        })));
      }
    };
    fetchAllHomeData();
  }, []);

  const parsedSettingsSlides = (() => {
    const raw = settings?.hero_slides;
    if (Array.isArray(raw)) return raw.filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.filter(Boolean);
      } catch {
        // ignore invalid JSON
      }
    }
    return [];
  })();

  const slides = parsedSettingsSlides.length > 0
    ? parsedSettingsSlides
    : [
        content?.home?.heroSlide1 || '/carousel_2.jpg',
        content?.home?.heroSlide2 || '/carousel_3.jpg',
        content?.home?.heroSlide3 || '/carousel_4.jpg',
        content?.home?.heroSlide4 || '/carousel_5.jpg'
      ].filter(Boolean);

  const maxAwardIndex = Math.max(0, awards.length - 4);
  const nextAward = () => setAwardPage(p => (p >= maxAwardIndex ? 0 : p + 1));
  const prevAward = () => setAwardPage(p => (p <= 0 ? maxAwardIndex : p - 1));

  const maxEminentIndex = Math.max(0, eminentList.length - 3);
  const nextEminent = () => setEminentIndex(p => (p >= maxEminentIndex ? 0 : p + 1));
  const prevEminent = () => setEminentIndex(p => (p <= 0 ? maxEminentIndex : p - 1));

  const maxTestimonialIndex = Math.max(0, testimonialsList.length - 3);
  const nextTestimonial = () => setTestimonialPage(p => (p >= maxTestimonialIndex ? 0 : p + 1));
  const prevTestimonial = () => setTestimonialPage(p => (p <= 0 ? maxTestimonialIndex : p - 1));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000); // Change slide every 5 seconds
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="home-page animate-fade-in">
      <div className="hero-sticky-container" style={{ position: 'relative' }}>
        {/* Hero Carousel Section */}
        <section className="hero-section">
          {slides.map((slide, index) => (
            <div 
              key={index} 
              className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundImage: `url(${slide})` }}
            ></div>
          ))}
          
          {/* Carousel Indicators */}
          <div className="carousel-indicators">
            {slides.map((_, index) => (
              <button 
                key={index} 
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
              ></button>
            ))}
          </div>
        </section>

        <section className="hero-text-section section-padding" style={{ backgroundColor: 'var(--white)' }}>
          <div className="container hero-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', margin: '0 auto', flexWrap: 'wrap' }}>
            <div style={{ flex: '1', minWidth: '300px', textAlign: 'center', zIndex: 10 }}>
              <h1 className="hero-title animate-float">
                {content?.home?.heroTitle || "Unlock Your Child's Genius"}
              </h1>
              <p className="hero-subtitle">
                {content?.home?.heroSubtitle || "Every child deserves the chance to broaden their abilities and reach greater heights. Unlock your child's potential with Brainobrain's Advanced Abacus & NLP Learning."}
              </p>
              <div className="hero-buttons">
                <Link to="/contactus" className="btn btn-accent">{content?.home?.heroButton || "Find Nearest Center"}</Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Stats Section */}
      <section className="global-impact section-padding" style={{ background: 'var(--white)' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '40px', flexWrap: 'wrap' }}>
          
          {/* Animated Mascot Video Left of Stats (toy only, background removed) */}
          <div style={{ flex: '0 0 auto', textAlign: 'center', minWidth: '240px', width: '280px', maxWidth: '100%', margin: '0 auto' }}>
            <TransparentMascotVideo src="/gemini_generated_video_6129be67.mp4" maxWidth={280} />
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px', flex: '1 1 500px', width: '100%' }}>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#e05a5a' }}><AnimatedStat value={content?.home?.stats1Value || "20+"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats1Label || "Years of<br/>Experience").replace('\n', '<br/>')}}></div>
            </div>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-green)' }}><AnimatedStat value={content?.home?.stats2Value || "45"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats2Label || "Countries<br/>Worldwide").replace('\n', '<br/>')}}></div>
            </div>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#5b9bd5' }}><AnimatedStat value={content?.home?.stats3Value || "1,000+"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats3Label || "Centres<br/>Worldwide").replace('\n', '<br/>')}}></div>
            </div>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#f0a044' }}><AnimatedStat value={content?.home?.stats4Value || "500K+"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats4Label || "Students<br/>Worldwide").replace('\n', '<br/>')}}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Reference Template Part 1: Why Brainobrain? */}
      <section className="why-bob-section">
        <div className="why-bob-container">
          {/* Left Column: Text & Buttons */}
          <div className="why-bob-left">
            <div className="brush-badge">
              <span>Why Brainobrain?</span>
            </div>

            <div className="why-bob-points">
              {whyBrainobrainPoints.map((item) => (
                <div key={item} className="why-bob-point-row">
                  <span className="why-bob-arrow">&gt;</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="why-bob-actions">
              <Link to="/aboutus" className="btn-bob-outline">
                Know more
              </Link>
              <button 
                type="button"
                onClick={() => window.dispatchEvent(new Event('openFranchiseModal'))} 
                className="btn-bob-solid"
              >
                Book a Free Trial Class
              </button>
            </div>
          </div>

          {/* Right Column: Person inside the green circle with floating problem stickers */}
          <div className="why-bob-right">
            <div className="thoughtful-child-wrapper">
              {/* Green circle containing the person */}
              <div className="person-green-circle" aria-hidden="true"></div>

              {/* The thoughtful child wearing Brainobrain green competition t-shirt */}
              <img 
                src="/thoughtful_child.png" 
                alt="Brainobrain Student Thinking" 
                className="thoughtful-child-img"
              />

              {/* Floating stickers matching user reference */}
              <div className="sticker sticker-red sticker-top-left">
                Lower learning<br />ability
              </div>
              <div className="sticker sticker-yellow sticker-top-right">
                Poor attention span
              </div>
              <div className="sticker sticker-yellow sticker-bottom-left">
                Poor Academic<br />performance
              </div>
              <div className="sticker sticker-red sticker-bottom-right">
                Lack of focus<br />& concentration
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Awards Section (Green Background; clicking any award redirects to /awards) */}
      <section className="home-awards-section home-awards-green section-padding">
        <div className="container">
          <div className="home-awards-header">
            <h2 className="home-awards-title">AWARDS</h2>
            <p className="home-awards-sub">Our excellence is well recognized.</p>
          </div>

          <div className="home-awards-carousel-wrap">
            <button
              type="button"
              className="home-awards-arrow"
              onClick={prevAward}
              aria-label="Previous awards"
            >
              <ChevronLeft size={22} />
            </button>

            <div className="home-awards-viewport">
              <div
                className="home-awards-track"
                style={{ transform: `translateX(-${awardPage * 25}%)` }}
              >
                {awards.map((award) => (
                  <Link
                    key={award.id}
                    to="/awards"
                    className="home-award-card"
                  >
                    <div className="home-award-img-box">
                      <img
                        src={resolveAssetUrl(award.image)}
                        alt={award.title}
                        loading="lazy"
                      />
                    </div>
                    <span className="home-award-name">{award.title}</span>
                  </Link>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="home-awards-arrow"
              onClick={nextAward}
              aria-label="Next awards"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          <div className="home-awards-footer">
            <Link to="/awards" className="home-awards-readmore">
              READ MORE ABOUT OUR AWARDS
            </Link>
          </div>
        </div>
      </section>

      {/* Brainobrain Courses Section (Below Awards) */}
      <section className="home-courses-section section-padding">
        <div className="container">
          <h2 className="home-courses-heading">BRAINOBRAIN COURSES</h2>
          <div className="home-courses-grid">
            {homeCourseCards.map((course) => (
              <div key={course.id} className={`home-course-card hcc-${course.variant}`}>
                <div className="hcc-logo-badge">
                  <img src="/logo.png" alt="Brainobrain" />
                </div>
                <div className="hcc-top-banner">
                  <h3>{course.title}</h3>
                  <div className="hcc-wave" aria-hidden="true" />
                </div>
                <div className="hcc-body">
                  <ul className="hcc-bullets">
                    {course.bullets.map((b) => (
                      <li key={b}>✓ {b}</li>
                    ))}
                  </ul>
                  <Link to={course.to} className="hcc-btn">
                    VIEW DETAILS
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Box Section (White Background) */}
      <section className="home-video-section section-padding">
        <div className="container">
          <h2 className="home-video-heading">
            {content?.home?.videoHeading || 'BRAINOBRAIN: WHERE LEADERS OF TOMORROW BEGIN THEIR JOURNEY TODAY'}
          </h2>

          <div className="home-video-box">
            {playVideo ? (
              <iframe
                src={content?.home?.videoUrl || 'https://www.youtube.com/embed/IrlFVYMPgYQ?enablejsapi=1&autoplay=1'}
                title="Brainobrain Official Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                className="home-video-poster-btn"
                onClick={() => setPlayVideo(true)}
                aria-label="Play Brainobrain Video"
              >
                <img
                  src={encodeURI(content?.home?.videoPosterImage || '/Video-image.png')}
                  onError={(e) => { e.currentTarget.src = '/carousel_2.jpg'; }}
                  alt="Brainobrain Leaders of Tomorrow"
                />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* The Brainobrain Advantage Section (Green Background, Below Video) */}
      <section className="advantage-section advantage-green section-padding">
        <div className="container">
          <h2 className="advantage-heading">THE BRAINOBRAIN ADVANTAGE</h2>

          <div className="advantage-honeycomb">
            <div className="adv-col adv-col-photo-sm">
              <div className="adv-hex-photo adv-hex-sm">
                <img src="/images/gallery/541671747_1260656062740299_5067234787422418502_n.jpg" alt="Brainobrain Student Learning" />
              </div>
            </div>

            <div className="adv-col adv-col-pair">
              <div className="adv-hex-photo adv-hex-md">
                <img src="/images/gallery/541970920_1260656082740297_1723963240483593770_n.jpg" alt="Brainobrain Students" />
              </div>
              <div className="adv-hex-card adv-accent-orange">
                <Calculator size={32} color="#ea580c" strokeWidth={1.7} />
                <h3>ABACUS LEARNING</h3>
                <p>With our comprehensive Abacus Learning program, children experience improved cognitive development.</p>
              </div>
            </div>

            <div className="adv-col adv-col-pair-reverse">
              <div className="adv-hex-card adv-accent-red">
                <Brain size={32} color="#d32f2f" strokeWidth={1.7} />
                <h3>ENHANCED COGNITIVE PROCESSING</h3>
                <p>Our programs boost children&apos;s cognitive processes, enabling faster and more accurate decision-making.</p>
              </div>
              <div className="adv-hex-photo adv-hex-md">
                <img src="/images/gallery/541126825_1260656196073619_2127957490679367364_n.jpg" alt="Cognitive Skills" />
              </div>
            </div>

            <div className="adv-col adv-col-center-low">
              <div className="adv-hex-card adv-accent-green">
                <Award size={32} color="#04724d" strokeWidth={1.7} />
                <h3>SKYROCKETED CONFIDENCE</h3>
                <p>Watch your child&apos;s confidence soar as they overcome academic hurdles and achieve their goals.</p>
              </div>
            </div>

            <div className="adv-col adv-col-pair-reverse">
              <div className="adv-hex-card adv-accent-dark">
                <GraduationCap size={32} color="#1f2937" strokeWidth={1.7} />
                <h3>SUPERIOR ACADEMIC PERFORMANCE</h3>
                <p>With improved focus &amp; enhanced skills, your child&apos;s academic performance will reach new heights.</p>
              </div>
              <div className="adv-hex-photo adv-hex-md">
                <img src="/images/gallery/541674143_1260656779406894_4159921519427127311_n.jpg" alt="Academic Excellence" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Starting the Journey to Excellence is Easy */}
      <section className="journey-section section-padding">
        <div className="container">
          <h2 className="journey-heading">
            STARTING THE JOURNEY TO EXCELLENCE<br />IS EASY
          </h2>

          <div className="journey-grid">
            <div className="journey-card journey-orange">
              <div className="journey-img-wrap">
                <img src={encodeURI(content?.home?.journey1Image || '/journey 1.png')} alt="Visit Our Learning Center" />
              </div>
              <div className="journey-badge">
                <BookOpen size={24} />
              </div>
              <div className="journey-body">
                <h3>{content?.home?.journey1Title || 'VISIT OUR LEARNING CENTER'}</h3>
                <p>{content?.home?.journey1Desc || "We'll share our approach, answer your questions, and guide you through the application process."}</p>
              </div>
            </div>

            <div className="journey-card journey-red">
              <div className="journey-img-wrap">
                <img src={encodeURI(content?.home?.journey2Image || '/Journey 2.png')} alt="Engage With Our Skills Training Program" />
              </div>
              <div className="journey-badge">
                <Lightbulb size={24} />
              </div>
              <div className="journey-body">
                <h3>{content?.home?.journey2Title || 'ENGAGE WITH OUR SKILLS TRAINING PROGRAM'}</h3>
                <p>{content?.home?.journey2Desc || 'Each program is 3 months long, with sessions held on weekends.'}</p>
              </div>
            </div>

            <div className="journey-card journey-green">
              <div className="journey-img-wrap">
                <img src={encodeURI(content?.home?.journey3Image || '/Journey 3.png')} alt="Watch Child Confidently Achieve" />
              </div>
              <div className="journey-badge">
                <Users size={24} />
              </div>
              <div className="journey-body">
                <h3>{content?.home?.journey3Title || 'WATCH CHILD CONFIDENTLY ACHIEVE AS THEY PRACTICE'}</h3>
                <p>{content?.home?.journey3Desc || "You'll see remarkable improvement in motivation & self-assurance."}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Views of Eminent Personalities (Green Background) */}
      <section className="eminent-section eminent-green section-padding">
        <div className="container">
          <h2 className="eminent-heading">VIEWS OF EMINENT PERSONALITIES</h2>

          <div className="eminent-carousel-wrap">
            <button type="button" className="home-awards-arrow" onClick={prevEminent} aria-label="Previous personality">
              <ChevronLeft size={22} />
            </button>

            <div className="eminent-viewport">
              <div
                className="eminent-track"
                style={{ transform: `translateX(-${eminentIndex * (100 / 3)}%)` }}
              >
                {eminentList.map((person) => {
                  const isExpanded = Boolean(expandedEminent[person.id]);
                  const preview = person.quote.length > 155 && !isExpanded
                    ? `${person.quote.slice(0, 152).trim()}...`
                    : person.quote;
                  return (
                    <div key={person.id} className="eminent-slide">
                      <article className="eminent-card">
                        <div className="eminent-photo-wrap">
                          <img src={resolveAssetUrl(person.image)} alt={person.name} loading="lazy" />
                        </div>
                        <div className="eminent-body">
                          <h3>{person.name}</h3>
                          <span className="eminent-role">{person.role}</span>
                          <p className="eminent-quote">{preview}</p>
                          <button
                            type="button"
                            className="eminent-readmore"
                            onClick={() => setExpandedEminent(prev => ({ ...prev, [person.id]: !prev[person.id] }))}
                          >
                            {isExpanded ? 'Show Less' : 'Read More'}
                          </button>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            <button type="button" className="home-awards-arrow" onClick={nextEminent} aria-label="Next personality">
              <ChevronRight size={22} />
            </button>
          </div>

          <div className="showcase-dots">
            {Array.from({ length: maxEminentIndex + 1 }, (_, i) => (
              <button
                key={i}
                type="button"
                className={i === eminentIndex ? 'active' : ''}
                onClick={() => setEminentIndex(i)}
                aria-label={`Eminent personalities page ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section (Above What Leaders Say) */}
      <section className="student-testimonials-section">
        <div className="container">
          <h2 className="student-testimonials-heading">TESTIMONIALS</h2>
        </div>

        <div className="student-testimonials-band">
          <div className="container student-testimonials-carousel-wrap">
            <button type="button" className="st-arrow-btn" onClick={prevTestimonial} aria-label="Previous testimonial">
              <ChevronLeft size={20} />
            </button>

            <div className="st-viewport">
              <div
                className="st-track"
                style={{ transform: `translateX(-${testimonialPage * (100 / 3)}%)` }}
              >
                {testimonialsList.map((item) => (
                  <div key={item.id} className="st-slide">
                    <div className="st-card">
                      <div className="st-card-top">
                        <div className="st-stars">
                          {[...Array(item.rating || 5)].map((_, i) => (
                            <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" />
                          ))}
                        </div>
                        <span className="st-quote-mark" aria-hidden="true">❝</span>
                      </div>
                      <p className="st-quote-text">{item.quote}</p>
                      <div className="st-profile">
                        <img src={resolveAssetUrl(item.avatar)} alt={item.name} className="st-avatar" />
                        <div>
                          <h4>{item.name}</h4>
                          <span>{item.role}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button type="button" className="st-arrow-btn" onClick={nextTestimonial} aria-label="Next testimonial">
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="st-dots">
            {Array.from({ length: maxTestimonialIndex + 1 }, (_, i) => (
              <button
                key={i}
                type="button"
                className={i === testimonialPage ? 'active' : ''}
                onClick={() => setTestimonialPage(i)}
                aria-label={`Testimonials slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (What Leaders Say — Green Background) */}
      <section className="testimonials-section testimonials-green section-padding">
        <div className="container">
          <h2 className="section-title">{content?.home?.testimonialTitle || "What Leaders Say"}</h2>
          <div className="testimonial-card">
            <p className="quote">{content?.home?.testimonialQuote || "\"Children from Brainobrain demonstrate extraordinary powers and do things that they all thought was impossible... I have no doubt, these children will make this a better country & better world.\""}</p>
            <div className="author">{content?.home?.testimonialAuthor || "- NR Narayana Murthy, Chief Mentor, Infosys"}</div>
          </div>
        </div>
      </section>

      {/* Blogs Section (First 3 Blogs + View More Blogs button) */}
      <section className="home-blogs-section section-padding">
        <div className="container">
          <h2 className="home-blogs-heading">BLOGS</h2>

          <div className="home-blogs-grid">
            {homeBlogs.slice(0, 3).map((post) => (
              <article key={post.id} className="home-blog-card">
                <div className="home-blog-img-wrap">
                  <img src={resolveAssetUrl(post.cover_image_url)} alt={post.title} loading="lazy" />
                </div>
                <div className="home-blog-body">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <button
                    type="button"
                    className="home-blog-readmore"
                    onClick={() => setSelectedHomeBlog(post)}
                  >
                    READ MORE
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="home-blogs-footer">
            <Link to="/blog" className="btn btn-primary">
              View More Blogs
            </Link>
          </div>
        </div>
      </section>

      {selectedHomeBlog && (
        <div
          className="home-blog-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedHomeBlog(null)}
        >
          <div className="home-blog-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="home-blog-modal-close"
              onClick={() => setSelectedHomeBlog(null)}
              aria-label="Close blog post"
            >
              <X size={20} />
            </button>
            <img
              src={resolveAssetUrl(selectedHomeBlog.cover_image_url)}
              alt={selectedHomeBlog.title}
              className="home-blog-modal-cover"
            />
            <div className="home-blog-modal-content">
              <h2>{selectedHomeBlog.title}</h2>
              <p>{selectedHomeBlog.content}</p>
            </div>
          </div>
        </div>
      )}

      {/* Frequently Asked Questions - before footer (5th image swapped to Home page) */}
      <section className="section-padding home-faq-section">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="text-light" style={{ marginBottom: '2rem' }}>Got questions? We've got answers.</p>
          </div>

          <div className="faq-container mx-auto" style={{ maxWidth: '800px' }}>
            {faqs.map((faq, index) => (
              <div
                key={faq.id || index}
                className="glass mb-4 rounded-xl overflow-hidden transition-all duration-300"
                style={{
                  border: 'none',
                  borderLeft: openFaq === index ? '4px solid var(--primary-green)' : 'none',
                  marginBottom: '1rem',
                  borderRadius: '14px'
                }}
              >
                <button
                  type="button"
                  style={{
                    width: '100%',
                    padding: '20px 30px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.05rem',
                    fontWeight: '600',
                    textAlign: 'left',
                    color: openFaq === index ? 'var(--primary-green)' : '#111827'
                  }}
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <span>{faq.question}</span>
                  {openFaq === index ? <ChevronUp size={20} className="text-green" /> : <ChevronDown size={20} />}
                </button>

                <div
                  style={{
                    maxHeight: openFaq === index ? '500px' : '0',
                    opacity: openFaq === index ? '1' : '0',
                    padding: openFaq === index ? '0 30px 20px' : '0 30px',
                    transition: 'all 0.3s ease-in-out',
                    overflow: 'hidden',
                    color: '#555',
                    lineHeight: '1.6'
                  }}
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <Link to="/faq" className="btn btn-primary">View All FAQs</Link>
          </div>
        </div>
      </section>

      {/* Brainobrain Global Presence (45 Countries at last) */}
      <section className="global-presence-section section-padding">
        <div className="container">
          <h2 className="global-presence-heading">BRAINOBRAIN GLOBAL PRESENCE</h2>
          <div className="global-flags-grid">
            {globalCountries.map((country) => (
              <div key={country.code} className="global-flag-item">
                <div className="global-flag-box">
                  <img
                    src={`https://flagcdn.com/w80/${country.code}.png`}
                    alt={`${country.name} flag`}
                    loading="lazy"
                  />
                </div>
                <span className="global-flag-name">{country.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
