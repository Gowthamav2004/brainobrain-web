import React, { createContext, useContext, useState, useEffect } from 'react';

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
    valuesItem1Desc: "We empower individuals to exceed their potential and make a meaningful impact on the world.",
    valuesItem2Title: "Core Value 02",
    valuesItem2Desc: "Let's create brighter futures, stronger communities, and a better world together."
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

export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);

  const fetchContent = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/content');
      const data = await res.json();
      if (Object.keys(data).length > 0) {
        setContent(data);
      }
    } catch (err) {
      console.error('Failed to fetch content, using defaults', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const saveContent = async (newContent) => {
    try {
      const res = await fetch('http://localhost:3001/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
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

  return (
    <ContentContext.Provider value={{ content, saveContent, loading }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => useContext(ContentContext);
