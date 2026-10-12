import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Map, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import franchiseImg from '../assets/franchising.png';
import './Franchising.css';

const districts = [
  "Madurai", "Theni", "Batlagundu", "Nilakottai",
  "Sivakasi", "Sivagangai", "Sattur", "Cumbum",
  "Rajapalayam", "Tirunelveli", "Thoothukudi", "Kanyakumari"
];

const maduraiCenters = [
  {
    name: "Brainobrain Madurai",
    address: "St.Mary's Loyala Complex, Indian Overseas Bank Upstairs, East Veli St, Madurai",
    phone: "9600001600",
    mapLink: "https://maps.app.goo.gl/AkX4CykFDXDVqS6Z7",
    mapEmbed: "https://maps.google.com/maps?q=East+Veli+Street,+New+Mahalipatti+Road,+Madurai+-+625001&t=&z=15&ie=UTF8&iwloc=&output=embed"
  },
  {
    name: "Brainobrain Jaihindpuram",
    address: "Bharathiyar Rd, Jaihindpuram, Madurai - 625011",
    phone: "9876543210",
    mapLink: "https://maps.google.com",
    mapEmbed: "https://maps.google.com/maps?q=Bharathiyar+Rd,+Jaihindpuram,+Madurai+-+625011&t=&z=15&ie=UTF8&iwloc=&output=embed"
  },
  {
    name: "Brainobrain Avaniyapuram",
    address: "ICICI Bank Upstairs, MMS Colony Bus Stop, Avaniyapuram, Madurai",
    phone: "9876543211",
    mapLink: "https://maps.google.com",
    mapEmbed: "https://maps.google.com/maps?q=ICICI+Bank+Upstairs,+MMS+Colony+Bus+Stop,+Avaniyapuram,+Madurai&t=&z=15&ie=UTF8&iwloc=&output=embed"
  }
];

const Franchising = () => {
  const { content } = useContent();
  const [selectedDistrict, setSelectedDistrict] = useState('Madurai');
  const [selectedCenterId, setSelectedCenterId] = useState(null);

  return (
    <div className="page-container franchising-page animate-fade-in" style={{ position: 'relative' }}>
      <div className="about-hero" style={{ position: 'relative', zIndex: 1, background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">Franchising <span className="text-red">Opportunities</span></h1>
          <p className="hero-subtitle text-white mt-10">
            {content?.franchising?.subtitle || "Join the world's leading institute for children's skill development."}
          </p>
        </div>
      </div>

      <section className="section-padding">
        <div className="container">

          {/* New content extracted from brainobrain.com */}
          <div style={{ display: 'flex', gap: '60px', alignItems: 'flex-end', justifyContent: 'center', marginBottom: '60px', maxWidth: '1050px', margin: '0 auto', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 500px', maxWidth: '600px' }}>
              <h2 className="section-title text-left" style={{ textAlign: 'left', fontSize: '2rem', marginBottom: '20px' }}>ELEVATE YOUR FUTURE WITH A BRAINOBRAIN FRANCHISE</h2>
              <p style={{ marginBottom: '25px', fontSize: '1.1rem', lineHeight: '1.6' }}>
                Discover our franchise opportunities designed to shape future leaders while providing entrepreneurial opportunities for aspiring individuals across the globe.
              </p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginTop: '30px', marginBottom: '20px', color: 'var(--primary-green)' }}>WHY A BRAINOBRAIN FRANCHISE?</h3>
              <ul className="benefits-list text-left" style={{ textAlign: 'left' }}>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                  <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                  <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                    <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Women Empowerment:</span>
                  </div>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                  <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                  <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                    <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Trusted, Established Brand:</span>
                  </div>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                  <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                  <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                    <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Comprehensive Support:</span>
                  </div>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                  <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                  <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                    <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Growth Opportunities:</span>
                  </div>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                  <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                  <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                    <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Community & Generational Impact:</span>
                  </div>
                </li>
              </ul>
            </div>
            <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start' }}>
              <img src={franchiseImg} alt="Franchising" style={{ maxWidth: '100%', maxHeight: '480px', height: 'auto', display: 'block' }} />
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: '20px', padding: '50px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', maxWidth: '1000px', margin: '0 auto 60px auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '50px' }}>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'var(--primary-green-dark, #04724d)', textTransform: 'uppercase', marginBottom: '15px' }}>FRANCHISEE REQUIREMENTS</h2>
              <div style={{ width: '60px', height: '4px', background: 'var(--primary-red, #e3000f)', margin: '0 auto' }}></div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', textAlign: 'left' }}>

              <div style={{ padding: '25px', borderRadius: '12px', boxShadow: '0 5px 20px rgba(0,0,0,0.05)', borderTop: '6px solid #04724d', background: '#fff' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '15px', color: '#04724d' }}>INFRASTRUCTURE</h3>
                <p style={{ lineHeight: '1.6', color: '#444' }}>1 or 2 classrooms that can accommodate 15 students each.</p>
              </div>

              <div style={{ padding: '25px', borderRadius: '12px', boxShadow: '0 5px 20px rgba(0,0,0,0.05)', borderTop: '6px solid #F59E0B', background: '#fff' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '15px', color: '#04724d' }}>INVESTMENT</h3>
                <p style={{ lineHeight: '1.6', color: '#444' }}>Contact us for investment details for your location.</p>
              </div>

              <div style={{ padding: '25px', borderRadius: '12px', boxShadow: '0 5px 20px rgba(0,0,0,0.05)', borderTop: '6px solid #3B82F6', background: '#fff' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '15px', color: '#04724d' }}>FACULTY</h3>
                <p style={{ lineHeight: '1.6', color: '#444' }}>Female Faculty with Graduation and Good Communication Skills.</p>
              </div>

            </div>
          </div>

          <div className="glass p-8 rounded-xl bg-green-light text-center district-card mx-auto mb-10" style={{ maxWidth: '1000px' }}>
            <h2 className="section-title text-white">Find a Center</h2>
            <p className="text-white" style={{ marginBottom: '40px' }}>Select a district and center to view details.</p>

            {/* Filter Boxes */}
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '10px' }}>
              <select
                value={selectedDistrict || ''}
                onChange={(e) => {
                  setSelectedDistrict(e.target.value);
                  setSelectedCenterId(null);
                }}
                style={{ padding: '15px 20px', borderRadius: '10px', width: '100%', maxWidth: '300px', fontSize: '1rem', border: 'none', outline: 'none', cursor: 'pointer', color: '#333' }}
              >
                <option value="">Select District</option>
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>

              <select
                value={selectedCenterId !== null ? selectedCenterId : ''}
                onChange={(e) => setSelectedCenterId(e.target.value !== '' ? Number(e.target.value) : null)}
                disabled={!selectedDistrict}
                style={{ padding: '15px 20px', borderRadius: '10px', width: '100%', maxWidth: '300px', fontSize: '1rem', border: 'none', outline: 'none', cursor: selectedDistrict ? 'pointer' : 'not-allowed', color: '#333', opacity: selectedDistrict ? 1 : 0.6 }}
              >
                <option value="">Select Center</option>
                {selectedDistrict === 'Madurai' ? (
                  maduraiCenters.map((c, idx) => (
                    <option key={idx} value={idx}>{c.name}</option>
                  ))
                ) : (
                  <option value="" disabled>No centers found</option>
                )}
              </select>
            </div>
          </div>

          {selectedDistrict && (
            <div className="glass p-8 rounded-xl animate-fade-in mx-auto" style={{ maxWidth: '1200px' }}>
              <h2 className="section-title text-center mb-10">
                {selectedCenterId !== null && selectedDistrict === 'Madurai'
                  ? maduraiCenters[selectedCenterId].name
                  : `Centers in ${selectedDistrict}`}
              </h2>

              <div className="locations-layout" style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>

                {/* Center Details - Only shown when a specific center is selected */}
                {selectedCenterId !== null && selectedDistrict === 'Madurai' && (
                  <div className="centers-list-col" style={{ flex: '1 1 350px' }}>
                    <div className="location-item active-center" style={{ padding: '25px', borderRadius: '15px', backgroundColor: 'rgba(4, 114, 77, 0.05)', borderLeft: '5px solid var(--primary-green)', display: 'flex', flexDirection: 'column' }}>
                      <div className="location-marker" style={{ marginBottom: '15px', position: 'static', transform: 'none' }}>
                        {String.fromCharCode(65 + selectedCenterId)}
                      </div>
                      <div className="location-details" style={{ paddingLeft: '0' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '15px', color: '#333' }}>{maduraiCenters[selectedCenterId].name}</h3>
                        <p style={{ fontSize: '1.1rem', marginBottom: '15px', lineHeight: '1.6' }}>{maduraiCenters[selectedCenterId].address}</p>
                        <p className="status text-green" style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Opens 9 AM</p>
                      </div>
                      <div className="location-actions" style={{ position: 'static', transform: 'none', opacity: 1, marginTop: '20px' }}>
                        <a href={maduraiCenters[selectedCenterId].mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                          <MapPin size={18} />
                          <span>Get Directions</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Map iframe - Always shown, either district map or specific center map */}
                <div className="map-col" style={{ flex: '2 1 500px' }}>
                  <iframe
                    key={selectedCenterId !== null ? `center-${selectedCenterId}` : `district-${selectedDistrict}`}
                    src={selectedCenterId !== null && selectedDistrict === 'Madurai'
                      ? maduraiCenters[selectedCenterId].mapEmbed
                      : `https://maps.google.com/maps?q=${selectedDistrict},+Tamil+Nadu&t=&z=11&ie=UTF8&iwloc=&output=embed`}
                    width="100%"
                    height="100%"
                    style={{ border: 0, borderRadius: '15px', minHeight: '450px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </div>
            </div>
          )}

          <div className="mt-10 text-center">
            <Link to="/contactus" className="btn btn-accent">Enquire to start a new Franchise</Link>
          </div>

        </div>
      </section>
    </div>
  );
};

export default Franchising;
