import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_URL } from '../config/api';

const ContentContext = createContext();

const defaultContent = {
  home: {
    heroTitle: "Unlock Your Child's Genius",
    heroSubtitle: "Every child deserves the chance to broaden their abilities and reach greater heights. Unlock your child's potential with Brainobrain's Advanced Abacus & NLP Learning.",
    heroButton: "Find Nearest Center",
    featuresTitle: "Why Choose Brainobrain?",
    feature1Title: "Enhanced Cognitive Processing",
    feature1Desc: "Our programs boost children's cognitive processes, enabling faster and more accurate decision-making.",
    feature2Title: "Skyrocketed Confidence",
    feature2Desc: "Watch your child's confidence soar as they overcome academic hurdles and achieve their goals.",
    feature3Title: "Superior Academic Performance",
    feature3Desc: "With improved focus & enhanced skills, your child's academic performance will reach new heights.",
    stats1Value: "20+",
    stats1Label: "Years of Experience",
    stats2Value: "45",
    stats2Label: "Countries Worldwide",
    stats3Value: "1,000+",
    stats3Label: "Centres Worldwide",
    stats4Value: "500K+",
    stats4Label: "Students Worldwide",
    heroSlide1: "/carousel_2.jpg",
    heroSlide2: "/carousel_3.jpg",
    heroSlide3: "/carousel_4.jpg",
    heroSlide4: "/carousel_5.jpg",
    videoHeading: "BRAINOBRAIN: WHERE LEADERS OF TOMORROW BEGIN THEIR JOURNEY TODAY",
    videoUrl: "https://www.youtube.com/embed/IrlFVYMPgYQ?enablejsapi=1&autoplay=1",
    videoPosterImage: "/Video-image.png",
    journey1Image: "/journey 1.png",
    journey1Title: "VISIT OUR LEARNING CENTER",
    journey1Desc: "We'll share our approach, answer your questions, and guide you through the application process.",
    journey2Image: "/Journey 2.png",
    journey2Title: "ENGAGE WITH OUR SKILLS TRAINING PROGRAM",
    journey2Desc: "Each program is 3 months long, with sessions held on weekends.",
    journey3Image: "/Journey 3.png",
    journey3Title: "WATCH CHILD CONFIDENTLY ACHIEVE AS THEY PRACTICE",
    journey3Desc: "You'll see remarkable improvement in motivation & self-assurance.",
    testimonialTitle: "What Leaders Say",
    testimonialQuote: "\"Children from Brainobrain demonstrate extraordinary powers and do things that they all thought was impossible... I have no doubt, these children will make this a better country & better world.\"",
    testimonialAuthor: "- NR Narayana Murthy, Chief Mentor, Infosys"
  },
  about: {
    title: "About Us",
    heroSubtitle: "Welcome! Brainobrain is a global family committed to shaping tomorrow's world by empowering the leaders of today and tomorrow.",
    section1Title: "About The Brainobrain Family",
    section1Desc1: "We began our journey in 2003, driven by a passion for education and a belief in the transformative potential of Advanced Abacus and Neuro-Linguistic Programming. Today, we are a thriving network of 1000 successful franchises in 45 countries, united by a shared vision and a common purpose.",
    section1Desc2: "Our diverse family comprises dynamic professionals, young in spirit and experienced in knowledge. We are immensely proud to have welcomed countless women entrepreneurs from various cultures and backgrounds. They have joined hands with us to build stronger communities.",
    vmTitle: "Our Vision & Mission",
    vmDesc: "Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Maecenas porttitor congue massa. Fusce posuere, magna sed pulvinar ultricies, purus lectus malesuada libero, sit amet commodo magna eros quis urna.",
    visionItem1Title: "Vision 01",
    visionItem1Desc: "To become one of the admirable organisations in this world in spreading the values of love, honesty, fun and happiness.",
    visionItem2Title: "Vision 02",
    visionItem2Desc: "To promote heart-based education for every one all over the world.",
    missionItem1Title: "Mission 01",
    missionItem1Desc: "To help you become the hero of your journey. Whether you're a parent nurturing your child's growth, or an entrepreneur.",
    missionItem2Title: "Mission 02",
    missionItem2Desc: "To provide unwavering support to guide you toward your goals and foster personal connections within our Big Family.",
    valuesItem1Title: "Core Value 01",
    valuesItem1Desc: "At Brainobrain, we believe every child has the potential to shine. Guided by love, honesty, fun and happiness, we create a joyful space where children build confidence, think creatively and give their best.",
    valuesItem2Title: "Core Value 02",
    valuesItem2Desc: "Together as one Big Family, we work towards brighter futures, stronger communities and a better world."
  },
  programs: {
    title: "Our Programs",
    subtitle: "Empowering children through Advanced Abacus & Neuro-Linguistic Programming.",
    prog1Title: "LittleBobs",
    prog1Subtitle: "For Children aged 4 to 6 years",
    prog1Desc: "The First-of-its-kind abacus programme for little children. LittleBobs helps children use their right and left brain effectively, thereby building a strong foundation for their schooling.",
    prog1Bullet1: "Duration: 3 Months per module",
    prog1Bullet2: "Total Modules: 6",
    prog1Bullet3: "2 Hours per week",
    prog1Bullet4: "Improves Focus & Concentration",
    prog2Title: "Brainobrain Abacus",
    prog2Subtitle: "For Children aged 7 to 14 years",
    prog2Desc: "Our core program utilizes the abacus and VAK (Visual, Auditory, Kinesthetic) methodology to enhance brain development, resulting in whole-brain stimulation.",
    prog2Bullet1: "Duration: 3-4 Months per level",
    prog2Bullet2: "Total Levels: 10",
    prog2Bullet3: "Enhances Memory & Speed",
    prog2Bullet4: "Self-Confidence Building through NLP"
  },
  nlpCamp: {
    title: "NLP Camp",
    description: "Neuro Linguistic Programming for Kids - A transformative experience."
  },
  franchising: {
    title: "Franchising Opportunities",
    description: "Join the Brainobrain family and start your own center."
  },
  awards: {
    title: "Awards & Recognitions",
    description: "Celebrating our global achievements."
  },
  events: {
    title: "Events",
    description: "Check out our latest events and competitions."
  },
  faq: {
    title: "Frequently Asked Questions",
    description: "Got questions? We have answers."
  }
};

const defaultSettings = {
  phone: '9600001300',
  email: 'brainobrainmadurai@gmail.com',
  address_line1: "St.Mary's Loyala Complex, Indian Overseas Bank Upstairs",
  address_line2: 'East Veli St, New Mahalipatti Road',
  city: 'Madurai',
  pincode: '625001',
  whatsapp: '919600001300',
  whatsapp_chat_url: 'https://wa.me/919600001300?text=Hello%20Brainobrain%20Madurai%2C%20I%20would%20like%20to%20know%20more%20about%20Admissions%20and%20Demo%20Classes.',
  instagram_url: 'https://www.instagram.com/brainobrain_madurai/?hl=en',
  instagram_handle: '@brainobrain_madurai',
  instagram_followers: '744+',
  facebook_url: 'https://www.facebook.com/brainobrainmadurai',
  facebook_handle: 'Brainobrain Madurai',
  facebook_likes: '1.2K+',
  google_maps_link: 'https://maps.app.goo.gl/AkX4CykFDXDVqS6Z7',
  google_maps_embed: 'https://maps.google.com/maps?q=East+Veli+Street,+New+Mahalipatti+Road,+Madurai+-+625001&t=&z=15&ie=UTF8&iwloc=&output=embed',
  site_title: 'Brainobrain Madurai',
  logo_url: '/logo.png'
};

export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(defaultContent);
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchContentAndSettings = useCallback(async () => {
    try {
      const [contentRes, settingsRes] = await Promise.all([
        fetch(`${API_URL}/api/content`).catch(() => null),
        fetch(`${API_URL}/api/settings`).catch(() => null)
      ]);

      if (contentRes && contentRes.ok) {
        const data = await contentRes.json();
        if (data && Object.keys(data).length > 0) {
          const merged = { ...defaultContent };
          for (const page of Object.keys(data)) {
            merged[page] = { ...(defaultContent[page] || {}), ...(data[page] || {}) };
          }
          setContent(merged);
        }
      }

      if (settingsRes && settingsRes.ok) {
        const sData = await settingsRes.json();
        if (sData && Object.keys(sData).length > 0) {
          setSettings(prev => ({ ...prev, ...sData }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch content or settings, using defaults', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContentAndSettings();
  }, [fetchContentAndSettings]);

  const saveContent = async (newContent) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/api/content`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(newContent)
      });
      if (res.ok) {
        setContent(newContent);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to save content', err);
      return false;
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        setSettings(prev => ({ ...prev, ...newSettings }));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to save settings', err);
      return false;
    }
  };

  return (
    <ContentContext.Provider value={{
      content,
      saveContent,
      settings,
      saveSettings,
      refreshSettings: fetchContentAndSettings,
      loading
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => useContext(ContentContext);
