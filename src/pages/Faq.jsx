import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqData = [
  {
    question: "What is Brainobrain?",
    answer: "Brainobrain is an advanced skill development programme for children. It is the first of its kind to integrate Abacus with Neuro Linguistic Programming (NLP). It focuses on whole brain development."
  },
  {
    question: "What is the right age to join Brainobrain?",
    answer: "We have two categories. 'LittleBobs' is for children aged 4 to 6 years. 'Brainobrain Abacus' is for children aged 7 to 14 years."
  },
  {
    question: "What is Neuro Linguistic Programming (NLP)?",
    answer: "NLP is the science of human excellence. It helps children understand how they learn, build self-esteem, overcome fears, and develop leadership qualities from a young age."
  },
  {
    question: "How long is the entire course?",
    answer: "The LittleBobs program consists of 6 modules (approx 1.5 years). The regular Brainobrain program consists of 10 levels (approx 30-40 months)."
  },
  {
    question: "Does my child have to practice at home?",
    answer: "Yes. Regular practice of just 15 minutes a day at home is recommended to see the best results and enhance their mental arithmetic speed."
  }
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    if (openIndex === index) {
      setOpenIndex(null);
    } else {
      setOpenIndex(index);
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="container section-padding">
        <div className="text-center mb-10">
          <h1 className="section-title">Frequently Asked Questions</h1>
          <p className="text-light">Got questions? We've got answers.</p>
        </div>

        <div className="faq-container mx-auto" style={{ maxWidth: '800px' }}>
          {faqData.map((faq, index) => (
            <div key={index} className={`glass mb-4 rounded-xl overflow-hidden transition-all duration-300 ${openIndex === index ? 'border-l-4 border-green-600' : ''}`} style={{ borderLeft: openIndex === index ? '4px solid var(--primary-green)' : 'none' }}>
              <button 
                className="w-100 p-8 text-left d-flex justify-between align-center"
                style={{ width: '100%', padding: '20px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', fontWeight: '600' }}
                onClick={() => toggleFaq(index)}
              >
                <span className={openIndex === index ? 'text-green' : ''}>{faq.question}</span>
                {openIndex === index ? <ChevronUp size={20} className="text-green" /> : <ChevronDown size={20} />}
              </button>
              
              <div 
                className="faq-answer"
                style={{ 
                  maxHeight: openIndex === index ? '300px' : '0', 
                  overflow: 'hidden', 
                  transition: 'max-height 0.3s ease-in-out',
                  padding: openIndex === index ? '0 30px 20px' : '0 30px',
                  opacity: openIndex === index ? '1' : '0',
                  color: 'var(--text-light)'
                }}
              >
                {faq.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Faq;
