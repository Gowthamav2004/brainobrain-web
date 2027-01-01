import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import './Faq.css';

const allFaqs = [
  { q: 'How effective is the Brainobrain program?', a: 'Brainobrain trains children to use both sides of their brains - logical and creative - simultaneously through carefully crafted syllabus and activities. Through abacus, kids acquire valuable skill sets which help them outdo their peers, become toppers at school and gain all-round development.' },
  { q: 'What is the duration of the Brainobrain programme?', a: 'LittleBobs has 6 modules of 3 months each. The Brainobrain Abacus programme has 10 levels of 3 months each. Classes are typically 2 hours once a week.' },
  { q: 'What is the purpose of Brainobrain Programme?', a: 'Brainobrain is a skill development programme designed to develop soft-skills, numerical abilities, concentration, memory, confidence and overall intelligence through Advanced Abacus and NLP.' },
  { q: 'Is my child eligible?', a: 'Yes. LittleBobs is for children aged 4 to 6 years. Brainobrain Abacus is for children aged 7 to 14 years.' },
  { q: 'What are the class sizes?', a: 'Batches are kept small for quality attention. LittleBobs typically has up to about 10 children per batch, and Brainobrain Abacus typically has up to about 15 children per batch.' },
  { q: 'Does my child get individual attention?', a: 'Yes. Small batch sizes and trained instructors ensure every child receives personal attention, guided practice and continuous feedback.' },
  { q: 'How much time will my child need to commit?', a: 'Attend class for 2 hours every week and practice 15 minutes daily at home with the abacus, as advised by the teacher.' },
  { q: 'Please tell me more about daily practice?', a: 'Daily 15-minute abacus practice is mandatory. Exercises given by the teacher should be done regularly in the Brainobrain method for best results.' },
  { q: 'As a parent what is my role?', a: 'Support your child with consistent daily practice, encourage a positive attitude, and stay connected with the center for progress updates.' },
  { q: 'How can my child get the best out of Brainobrain?', a: 'Attend classes regularly, complete daily practice, participate in activities/competitions, and apply concentration and confidence skills at school and home.' },
  { q: 'Can I transfer my child to some other Brainobrain Center?', a: 'Yes. Brainobrain is a global franchise network, so transfers to other authorized centers are possible as per center guidelines.' },
  { q: 'Certificates?', a: 'Children receive Brainobrain international certification after successful completion of each module/level assessment.' },
  { q: 'How do you check the quality?', a: 'Quality is maintained through trained certified instructors, structured syllabus, assessments, and regional, national and international competitions.' },
  { q: 'Whether my child can participate in Camps?', a: 'Yes. Eligible children can join NLP Leadership Camps and other Brainobrain events conducted at select locations.' },
  { q: 'What would be the improvements? What difference?', a: 'Children typically improve in concentration, memory, listening, visualization, speed & accuracy, problem-solving, confidence, creativity and academic performance.' },
  { q: 'Will it help in academics and any other?', a: 'Yes. Brainobrain complements school learning and also builds life skills such as attitude, communication, leadership and self-confidence.' },
  { q: 'What is unique about Brainobrain Syllabus?', a: 'It uniquely combines Advanced Abacus Mental Arithmetic with International NLP and personality development in a child-centric, kids-friendly syllabus.' },
  { q: 'Will children enjoy the program?', a: 'Yes. Sessions are interactive, playful and engaging, with activities that make learning MATH & NLP fun.' },
  { q: 'Is this program for normal child?', a: 'Yes. Brainobrain is designed for typical school-going children who want stronger focus, confidence and learning ability.' },
  { q: 'How much should I wait to see a difference?', a: 'Many parents notice improvements in focus and confidence within the first few months with regular class attendance and daily practice.' },
  { q: 'How can I find an abacus class near me for my child?', a: 'Use Find Center on this site to locate Brainobrain centers by district, or contact us and we will guide you to the nearest learning center.' },
  { q: 'Do you have abacus class online?', a: 'Online class options may be available based on location and enquiry type. Post an Online Class Enquiry and our team will assist you.' },
  { q: 'How is Brainobrain different from other abacus coaching centers?', a: 'Brainobrain integrates Abacus with NLP and life skills, uses a global kids-friendly syllabus, certified instructors, and quality assessment through competitions across 45+ countries.' },
  { q: 'How does Brainobrain complement traditional education?', a: 'It nurtures mental formation beyond marks — improving concentration, memory, creativity, confidence and attitude so children perform better academically and personally.' }
];

const Faq = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="page-container animate-fade-in">
      <div className="container section-padding">
        <div className="text-center mb-10">
          <h1 className="section-title text-center">FAQ</h1>
          <p className="text-center" style={{ color: '#6b7280', marginBottom: '1.75rem' }}>
            We've got the answers for thousands of questions
          </p>
        </div>

        <div className="all-faq-grid">
          {allFaqs.map((item, index) => (
            <div key={item.q} className={`all-faq-item ${openFaq === index ? 'open' : ''}`}>
              <button
                type="button"
                className="all-faq-q"
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
              >
                <span><strong>Q.</strong> {item.q}</span>
                {openFaq === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {openFaq === index && (
                <div className="all-faq-a">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Faq;
