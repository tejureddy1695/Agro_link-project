import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sprout, ShoppingCart, MessageCircle, Cloud, Leaf, TrendingUp, 
  CreditCard, BookOpen, MapPin, Microscope, FileText, Users, 
  Package, Calendar, Shield, Bell, Menu, X, CheckCircle, ArrowRight, 
  Mail, Phone, Send, Facebook, Twitter, Instagram, Linkedin
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });

  const features = [
    { icon: <Users className="w-8 h-8" />, title: "User Module", description: "Role-based sign-up for Farmers, Buyers & Admins with OTP login, KYC verification, and multilingual support", color: "from-blue-500 to-blue-600" },
    { icon: <ShoppingCart className="w-8 h-8" />, title: "Marketplace", description: "Direct marketplace with real-time bidding, smart crop suggestions, and auto-matching", color: "from-green-500 to-green-600" },
    { icon: <MessageCircle className="w-8 h-8" />, title: "Chat & Negotiation", description: "Real-time messaging with auto-translation and price negotiation", color: "from-purple-500 to-purple-600" },
    { icon: <Cloud className="w-8 h-8" />, title: "Weather Alerts", description: "Localized forecasts, AI planting suggestions, and voice alerts", color: "from-cyan-500 to-cyan-600" },
    { icon: <Leaf className="w-8 h-8" />, title: "Crop Advisory", description: "AI disease detection, crop schedules, and irrigation tips", color: "from-emerald-500 to-emerald-600" },
    { icon: <TrendingUp className="w-8 h-8" />, title: "Live Market Rates", description: "Real-time mandi prices and predictive analytics", color: "from-orange-500 to-orange-600" },
    { icon: <CreditCard className="w-8 h-8" />, title: "Digital Payments", description: "Secure payments with UPI, invoice generation, and GST", color: "from-indigo-500 to-indigo-600" },
    { icon: <BookOpen className="w-8 h-8" />, title: "Agri-Education", description: "Videos, articles, and quizzes in regional languages", color: "from-rose-500 to-rose-600" },
    { icon: <Bell className="w-8 h-8" />, title: "Geo-Notifications", description: "Location-based alerts and SMS fallback", color: "from-yellow-500 to-yellow-600" },
    { icon: <Microscope className="w-8 h-8" />, title: "Soil Health", description: "AI crop recommendations based on soil parameters", color: "from-teal-500 to-teal-600" },
    { icon: <FileText className="w-8 h-8" />, title: "Government Schemes", description: "Latest schemes, subsidies, and eligibility checker", color: "from-violet-500 to-violet-600" },
    { icon: <Users className="w-8 h-8" />, title: "Community Forum", description: "Agri StackOverflow with expert advice", color: "from-pink-500 to-pink-600" },
    { icon: <Package className="w-8 h-8" />, title: "Input Marketplace", description: "Buy seeds and fertilizers from verified vendors", color: "from-amber-500 to-amber-600" },
    { icon: <Calendar className="w-8 h-8" />, title: "Smart Calendar", description: "Customizable reminders with Google sync", color: "from-lime-500 to-lime-600" },
    { icon: <Shield className="w-8 h-8" />, title: "Admin Panel", description: "Complete management and analytics dashboard", color: "from-red-500 to-red-600" }
  ];

  const stats = [
    { number: "10,000+", label: "Active Farmers" },
    { number: "5,000+", label: "Registered Buyers" },
    { number: "50,000+", label: "Successful Deals" },
    { number: "15+", label: "Languages" }
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    alert('Thank you! We will contact you soon.');
    setContactForm({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="bg-gradient-to-br from-green-500 to-blue-600 p-2 rounded-lg">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">AgroLink</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-gray-700 hover:text-green-600 font-medium transition-colors">Features</a>
              <a href="#about" className="text-gray-700 hover:text-green-600 font-medium transition-colors">About</a>
              <a href="#contact" className="text-gray-700 hover:text-green-600 font-medium transition-colors">Contact</a>
              <button onClick={() => navigate('/login')} className="text-green-600 hover:text-green-700 font-semibold px-4 py-2">Login</button>
              <button onClick={() => navigate('/signup')} className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all">Sign Up</button>
            </div>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white px-4 py-4 space-y-3">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2">Features</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="block py-2">About</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-2">Contact</a>
            <button onClick={() => { setMobileMenuOpen(false); navigate('/login'); }} className="block w-full text-left text-green-600 font-semibold py-2">Login</button>
            <button onClick={() => { setMobileMenuOpen(false); navigate('/signup'); }} className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold">Sign Up</button>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-16 px-4 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold inline-block mb-4">🌾 Empowering Agriculture</span>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Connect Farmers with Buyers <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">Directly</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">Break free from middlemen. Get weather alerts, market rates, and crop advisory in your language.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button onClick={() => navigate('/signup')} className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
                Get Started Free <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-6 mt-12">
              {stats.map((stat, i) => (
                <div key={i} className="text-center lg:text-left">
                  <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">{stat.number}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="relative z-10 bg-white rounded-2xl shadow-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-br from-green-500 to-blue-600 p-3 rounded-lg"><Sprout className="w-8 h-8 text-white" /></div>
                <div><div className="font-semibold">Smart Farming Platform</div><div className="text-sm text-gray-500">AI-Powered</div></div>
              </div>
              <div className="space-y-4">
                {[
                  { icon: <Cloud className="w-5 h-5 text-blue-600" />, text: "Weather Alerts", status: "Active" },
                  { icon: <TrendingUp className="w-5 h-5 text-green-600" />, text: "Market Rates", status: "Live" },
                  { icon: <MessageCircle className="w-5 h-5 text-purple-600" />, text: "Buyer Connect", status: "Online" },
                  { icon: <Leaf className="w-5 h-5 text-emerald-600" />, text: "Disease Detection", status: "AI Ready" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">{item.icon}<span className="font-medium">{item.text}</span></div>
                    <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">{item.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-600">Everything for modern farming</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="group p-6 rounded-2xl border-2 border-gray-100 hover:border-transparent hover:shadow-xl transition-all">
                <div className={`inline-block p-3 rounded-xl bg-gradient-to-br ${f.color} mb-4 group-hover:scale-110 transition-transform`}>
                  <div className="text-white">{f.icon}</div>
                </div>
                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-gray-600">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 px-4 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">About AgroLink</h2>
            <p className="text-xl text-gray-600">Revolutionizing Indian agriculture</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-gray-600 mb-4">AgroLink empowers Indian farmers by eliminating middlemen and providing direct access to buyers. We combine AI technology with agricultural expertise.</p>
              <p className="text-gray-600 mb-4">Our platform provides weather alerts, market insights, disease detection, and farming advice in local languages.</p>
              <div className="grid grid-cols-3 gap-4 mt-8">
                <div className="text-center p-4 bg-green-50 rounded-lg"><div className="text-3xl font-bold text-green-600">2020</div><div className="text-sm text-gray-600">Founded</div></div>
                <div className="text-center p-4 bg-blue-50 rounded-lg"><div className="text-3xl font-bold text-blue-600">15+</div><div className="text-sm text-gray-600">States</div></div>
                <div className="text-center p-4 bg-purple-50 rounded-lg"><div className="text-3xl font-bold text-purple-600">24/7</div><div className="text-sm text-gray-600">Support</div></div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-2xl p-8">
              <h3 className="text-2xl font-bold mb-6">Why Choose Us?</h3>
              <div className="space-y-4">
                {[
                  "No middlemen - Direct connection",
                  "AI-powered crop advisory",
                  "Real-time weather & market data",
                  "15+ languages supported",
                  "Secure digital payments",
                  "Free educational resources"
                ].map((text, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                    <span className="text-gray-700">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Get In Touch</h2>
            <p className="text-xl text-gray-600">We're here to help you succeed</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-8">
              <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-green-100 p-3 rounded-lg"><MapPin className="w-6 h-6 text-green-600" /></div>
                  <div><div className="font-semibold mb-1">Address</div><p className="text-gray-600">123 Agriculture Plaza, New Delhi, India 110001</p></div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg"><Phone className="w-6 h-6 text-blue-600" /></div>
                  <div><div className="font-semibold mb-1">Phone</div><p className="text-gray-600">+91 1800-123-4567 (Toll Free)</p></div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-purple-100 p-3 rounded-lg"><Mail className="w-6 h-6 text-purple-600" /></div>
                  <div><div className="font-semibold mb-1">Email</div><p className="text-gray-600">support@agrolink.in</p></div>
                </div>
              </div>
              <div className="mt-8">
                <h4 className="font-semibold mb-4">Follow Us</h4>
                <div className="flex gap-4">
                  {[<Facebook />, <Twitter />, <Instagram />, <Linkedin />].map((icon, i) => (
                    <div key={i} className="bg-white p-3 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">{icon}</div>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-2xl font-bold mb-6">Send Message</h3>
              <form onSubmit={handleContactSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Name *</label>
                  <input type="text" required className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="Your name" value={contactForm.name} onChange={(e) => setContactForm({...contactForm, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <input type="email" required className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="your@email.com" value={contactForm.email} onChange={(e) => setContactForm({...contactForm, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <input type="tel" className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="1234567890" value={contactForm.phone} onChange={(e) => setContactForm({...contactForm, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Message *</label>
                  <textarea required rows="4" className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="Your message" value={contactForm.message} onChange={(e) => setContactForm({...contactForm, message: e.target.value})}></textarea>
                </div>
                <button type="submit" className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-xl transition-all flex items-center justify-center gap-2">
                  Send Message <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sprout className="w-8 h-8 text-green-500" />
            <span className="text-2xl font-bold">AgroLink</span>
          </div>
          <p className="text-gray-400 mb-6">Empowering farmers, connecting communities, transforming agriculture</p>
          <div className="text-gray-500 text-sm">© 2024 AgroLink. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
