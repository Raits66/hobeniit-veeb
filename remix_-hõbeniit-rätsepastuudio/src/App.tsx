/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  X, 
  Instagram, 
  Facebook, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  ChevronRight,
  Scissors,
  Heart,
  Sparkles,
  Edit2,
  Save,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Settings as SettingsIcon,
  Check,
  Video,
  Upload,
  Loader2,
  Play,
  LayoutGrid,
  List
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Link, 
  useParams, 
  useNavigate,
  useLocation,
  Navigate
} from 'react-router-dom';

// --- Context & Types ---

interface AppData {
  settings: any[];
  content: any[];
  services: any[];
  media: any[];
  gallery: any[];
  work_images: any[];
}

const AdminContext = createContext<{
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  isEditing: boolean;
  setIsEditing: (val: boolean) => void;
  data: AppData | null;
  refreshData: () => void;
}>({
  isAdmin: false,
  setIsAdmin: () => {},
  isEditing: false,
  setIsEditing: () => {},
  data: null,
  refreshData: () => {},
});

// --- Components ---

const EditableText = ({ 
  id, 
  className, 
  element: Element = 'p', 
  table = 'content', 
  field = 'value' 
}: { 
  id: string | number, 
  className?: string, 
  element?: any, 
  table?: 'content' | 'services' | 'gallery',
  field?: string
}) => {
  const { isEditing, data, refreshData } = useContext(AdminContext);
  
  let item: any;
  if (table === 'content') {
    item = data?.content.find(c => c.id === id);
  } else if (table === 'services') {
    item = data?.services.find(s => s.id === Number(id));
  } else if (table === 'gallery') {
    item = data?.gallery.find(g => g.id === Number(id));
  }

  const [value, setValue] = useState(item?.[field] || '');
  const [isLocalEditing, setIsLocalEditing] = useState(false);

  useEffect(() => {
    if (item) setValue(item[field]);
  }, [item, field]);

  const handleSave = async () => {
    const endpoint = table === 'content' ? '/api/content' : table === 'services' ? '/api/services' : '/api/gallery/update';
    
    let body: any;
    if (table === 'content') {
      body = { id, value, is_published: item?.is_published };
    } else if (table === 'services') {
      body = { ...item, [field]: value };
    } else if (table === 'gallery') {
      body = { ...item, [field]: value };
    }

    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setIsLocalEditing(false);
    refreshData();
  };

  if (!item && !isEditing) return null;

  if (isEditing && isLocalEditing) {
    return (
      <div className="relative group w-full">
        <textarea 
          value={value} 
          onChange={(e) => setValue(e.target.value)}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className={`w-full bg-white/10 border border-accent p-2 outline-none ${className}`}
          rows={3}
          autoFocus
        />
        <div className="absolute -top-8 right-0 flex space-x-1">
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleSave();
            }} 
            className="bg-green-500 text-white p-1 rounded hover:bg-green-600 transition-colors"
          >
            <Save size={16} />
          </button>
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsLocalEditing(false);
            }} 
            className="bg-red-500 text-white p-1 rounded hover:bg-red-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group">
      <Element className={`${className} ${item && !item.is_published ? 'opacity-50' : ''}`}>
        {value || (isEditing ? <span className="italic opacity-30">Lisa tekst...</span> : '')}
      </Element>
      {isEditing && (
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsLocalEditing(true);
          }}
          className="absolute -top-6 -right-6 bg-accent text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-20"
        >
          <Edit2 size={12} />
        </button>
      )}
    </div>
  );
};

const EditableImage = ({ category, className, alt, id: galleryId }: { category?: string, className?: string, alt?: string, id?: number }) => {
  const { isEditing, data, refreshData } = useContext(AdminContext);
  
  // If it's a gallery item, we find it in data.gallery
  // If it's a category item (hero/about), we find it in data.media
  const image = category 
    ? data?.media.find(m => m.category === category)
    : data?.gallery.find(g => g.id === galleryId);
  
  const [showPicker, setShowPicker] = useState(false);

  const handleSelect = async (url: string) => {
    if (category) {
      await fetch('/api/media/update_category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, category }),
      });
    } else if (galleryId) {
      const media = data?.media.find(m => m.url === url);
      if (media) {
        await fetch('/api/gallery/update_media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gallery_id: galleryId, media_id: media.id }),
        });
      }
    }
    setShowPicker(false);
    refreshData();
  };

  const imageUrl = category ? image?.url : image?.url;

  return (
    <div className="relative group h-full w-full">
      <img 
        src={imageUrl || 'https://picsum.photos/800/600'} 
        alt={image?.alt || alt} 
        className={className}
        referrerPolicy="no-referrer"
      />
      {isEditing && (
        <button 
          onClick={() => setShowPicker(true)}
          className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
        >
          <ImageIcon className="text-white" />
        </button>
      )}
      {showPicker && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 md:p-10">
          <div className="bg-white w-full max-w-4xl p-6 md:p-8 rounded-lg overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-serif">Vali pilt</h3>
              <button onClick={() => setShowPicker(false)}><X /></button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data?.media.map(m => (
                <div key={m.id} className="relative aspect-square cursor-pointer group" onClick={() => handleSelect(m.url)}>
                  <img 
                    src={m.url} 
                    className="w-full h-full object-cover rounded hover:opacity-80 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/20 transition-opacity">
                    <Check className="text-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { data } = useContext(AdminContext);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getSetting = (key: string) => data?.settings.find(s => s.key === key)?.value;

  const navLinks = [
    { name: 'Avaleht', href: '/#home' },
    { name: 'Meist', href: '/#about' },
    { name: 'Teenused', href: '/#services' },
    { name: 'Galerii', href: '/#gallery' },
    { name: 'Kontakt', href: '/#contact' },
  ];

  return (
    <div 
      className="min-h-screen selection:bg-accent/30"
      style={{ 
        '--color-bg': getSetting('bg_color'),
        '--color-ink': getSetting('ink_color'),
        '--color-accent': getSetting('accent_color'),
        '--color-secondary': getSetting('secondary_color'),
      } as any}
    >
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${isScrolled || !isHome ? 'bg-white/90 backdrop-blur-md py-4 shadow-sm' : 'bg-transparent py-8'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <Link to="/" className="text-3xl font-serif tracking-[0.2em] uppercase text-ink group relative overflow-hidden">
            <span className="relative z-10">{getSetting('site_name')}</span>
            <motion.div 
              className="absolute bottom-0 left-0 w-full h-1/3 bg-accent/5 -z-0"
              initial={{ x: '-100%' }}
              whileHover={{ x: 0 }}
              transition={{ duration: 0.4 }}
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-12">
            {navLinks.map((link) => {
              const isActive = location.hash === link.href.replace('/', '');
              return (
                <Link 
                  key={link.name} 
                  to={link.href} 
                  className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden text-ink"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-bg pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col space-y-10 items-center justify-center h-full">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link 
                    to={link.href} 
                    className="text-4xl font-serif italic tracking-wide text-ink hover:text-accent transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-ink text-white py-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0">
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-serif tracking-widest uppercase mb-4">{getSetting('site_name')}</h2>
            <p className="text-white/50 text-sm max-w-xs">
              Käsitööna valminud elegants ja täiuslik istuvus igaks elujuhtumiks.
            </p>
          </div>

          <div className="flex space-x-6">
            <a href={getSetting('instagram_url')} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-accent hover:border-accent transition-all duration-300">
              <Instagram size={18} />
            </a>
            <a href={getSetting('facebook_url')} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-accent hover:border-accent transition-all duration-300">
              <Facebook size={18} />
            </a>
            <a href={`mailto:${getSetting('email_address')}`} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-accent hover:border-accent transition-all duration-300">
              <Mail size={18} />
            </a>
          </div>

          <div className="text-center md:text-right text-white/50 text-xs uppercase tracking-widest">
            <p>&copy; {new Date().getFullYear()} {getSetting('site_name')} Rätsepastuudio</p>
            <p className="mt-2">Kõik õigused kaitstud</p>
          </div>
        </div>
      </footer>

      <AdminPanel />
      <VeoGenerator />
    </div>
  );
};

const ServicePage = () => {
  const { id } = useParams();
  const { data } = useContext(AdminContext);
  const service = data?.services.find(s => s.id === Number(id));
  const navigate = useNavigate();

  if (!service) return (
    <div className="h-screen flex flex-col items-center justify-center p-10 text-center bg-bg">
      <h2 className="text-3xl font-serif mb-4 text-ink">Teenust ei leitud</h2>
      <p className="text-ink/60 mb-8">Vabandame, aga otsitud teenust ei eksisteeri või on see eemaldatud.</p>
      <Link to="/" className="btn-primary">Tagasi avalehele</Link>
    </div>
  );

  return (
    <div className="pt-32 pb-24 px-6 min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center space-x-4 mb-8">
            <Link to="/#services" className="text-accent hover:underline flex items-center space-x-1 font-medium">
              <ChevronRight className="rotate-180" size={16} />
              <span>Tagasi teenuste juurde</span>
            </Link>
            <div className="h-px flex-grow bg-accent/10"></div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <EditableText id={service.id} table="services" field="title" element="h1" className="text-5xl md:text-7xl font-serif text-ink mb-4" />
              <div className="flex items-center space-x-2 text-accent uppercase tracking-widest text-sm font-medium">
                {service.icon === 'Sparkles' && <Sparkles size={18} />}
                {service.icon === 'Heart' && <Heart size={18} />}
                {service.icon === 'Scissors' && <Scissors size={18} />}
                <EditableText id={service.id} table="services" field="price" element="span" />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-8">
              <div className="prose prose-lg max-w-none text-ink/80 leading-relaxed">
                <EditableText id={service.id} table="services" field="description" className="text-xl italic font-serif text-secondary mb-8" />
                <div className="space-y-6">
                  {(service.long_description || '').split('\n\n').filter(Boolean).map((para: string, i: number) => (
                    <p key={i}>{para}</p>
                  ))}
                  {!service.long_description && (
                    <p className="italic opacity-40">Teenuse kirjeldus puudub. Lisa see admin paneelist.</p>
                  )}
                </div>
                <h4 className="text-2xl font-serif text-ink mt-12 mb-4">Kuidas protsess toimub?</h4>
                <ul className="space-y-4 list-none p-0">
                  <li className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-accent text-xs shrink-0 mt-1">1</div>
                    <span><strong>Esimene konsultatsioon:</strong> Arutame läbi Teie soovid, valime kangad ja võtame mõõdud.</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-accent text-xs shrink-0 mt-1">2</div>
                    <span><strong>Esimene proov:</strong> Proovime rõivaeset, mis on veel poolik, et teha vajalikud korrektuurid.</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-accent text-xs shrink-0 mt-1">3</div>
                    <span><strong>Lõppviimistlus:</strong> Viimistleme detailid ja rõivaese on valmis üleandmiseks.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white p-8 rounded-2xl border border-black/5 shadow-xl">
                <h4 className="text-xl font-serif mb-6">Broneeri aeg</h4>
                <p className="text-sm text-ink/60 mb-8 leading-relaxed">
                  Huvi korral võtke meiega ühendust ja lepime kokku sobiva aja konsultatsiooniks.
                </p>
                <a href="/#contact" className="btn-primary w-full text-center block rounded-xl">
                  Võta ühendust
                </a>
              </div>
              
              <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-4 border-white relative group">
                <EditableImage category="about" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const WorkDetailPage = () => {
  const { id } = useParams();
  const { data, isEditing, refreshData } = useContext(AdminContext);
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const work = data?.gallery.find(g => g.id === Number(id));
  const images = data?.work_images.filter(wi => wi.gallery_id === Number(id)) || [];

  const toggleWorkImage = async (mediaId: number) => {
    if (!id) return;
    try {
      const response = await fetch('/api/work_images/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gallery_id: parseInt(id, 10), media_id: mediaId }),
      });
      if (response.ok) {
        refreshData();
      } else {
        console.error("Failed to toggle work image");
      }
    } catch (error) {
      console.error("Error toggling work image:", error);
    }
  };

  if (!work) return <div className="pt-32 text-center font-serif">Tööd ei leitud</div>;

  return (
    <div className="pt-32 pb-24 px-6 bg-bg min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-16 border-b border-accent/10 pb-8">
          <div className="flex-grow">
            <EditableText id={work.id} table="gallery" field="title" element="h1" className="text-4xl md:text-5xl font-serif text-ink mb-4" />
          </div>
          <button onClick={() => navigate(-1)} className="text-accent hover:text-secondary transition-colors flex items-center space-x-2 font-serif italic shrink-0 ml-4">
            <ChevronRight className="rotate-180" size={20} />
            <span>Tagasi</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {/* Cover image */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative aspect-square rounded-xl overflow-hidden shadow-lg cursor-pointer group"
            onClick={() => setSelectedImage(work.url)}
          >
            <img src={work.url} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Eye className="text-white" size={24} />
            </div>
          </motion.div>

          {/* Additional images */}
          {images.map((img, idx) => (
            <motion.div 
              key={img.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="relative aspect-square rounded-xl overflow-hidden shadow-lg cursor-pointer group"
              onClick={() => setSelectedImage(img.url)}
            >
              <img src={img.url} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Eye className="text-white" size={24} />
              </div>
            </motion.div>
          ))}

          {isEditing && (
            <div className="border-2 border-dashed border-accent/20 rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-4 bg-white/50">
              <p className="text-[10px] uppercase tracking-widest text-ink/40">Lisa pilte meediateegist</p>
              <div className="grid grid-cols-4 gap-2 w-full overflow-y-auto max-h-[200px] p-2">
                {data?.media.map(m => {
                  const isSelected = images.some(wi => wi.media_id === m.id);
                  return (
                    <button 
                      key={m.id} 
                      onClick={() => toggleWorkImage(m.id)}
                      className={`relative aspect-square rounded overflow-hidden border-2 transition-all ${isSelected ? 'border-accent' : 'border-transparent'}`}
                    >
                      <img src={m.url} className="w-full h-full object-cover" />
                      {isSelected && <div className="absolute inset-0 bg-accent/20 flex items-center justify-center"><Check className="text-white" size={12} /></div>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
            onClick={() => setSelectedImage(null)}
          >
            <button className="absolute top-6 right-6 text-white hover:text-accent transition-colors">
              <X size={32} />
            </button>
            <motion.img 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={selectedImage} 
              className="max-w-full max-h-full object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const GalleryPage = () => {
  const { data, isEditing } = useContext(AdminContext);
  const navigate = useNavigate();

  return (
    <div className="pt-32 pb-24 px-6 bg-bg min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
          <div>
            <h2 className="text-accent uppercase tracking-widest text-sm mb-4 font-medium">Galerii</h2>
            <h1 className="text-5xl md:text-6xl font-serif text-ink">Meie tehtud tööd</h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <button onClick={() => navigate(-1)} className="text-accent hover:text-secondary transition-colors flex items-center space-x-2 font-serif italic">
              <ChevronRight className="rotate-180" size={20} />
              <span>Tagasi</span>
            </button>
          </div>
        </div>

        <div className="space-y-24 md:space-y-32">
          {data?.gallery.map((item, index) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className={`flex flex-col md:flex-row items-center gap-12 md:gap-20 ${index % 2 === 1 ? 'md:flex-row-reverse' : ''}`}
            >
              <div className="w-full md:w-1/2">
                <Link to={`/galerii/${item.id}`} className="block relative group">
                  <div className="absolute inset-0 border-2 border-accent/20 rounded-2xl translate-x-4 translate-y-4 transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-2"></div>
                  <div className="relative aspect-[4/5] md:aspect-[3/4] overflow-hidden rounded-2xl shadow-xl z-10">
                    <EditableImage id={item.id} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                </Link>
              </div>
              
              <div className="w-full md:w-1/2 space-y-6">
                <div className="inline-block px-4 py-1 bg-accent/10 text-accent text-[10px] uppercase tracking-[0.2em] font-medium rounded-full">
                  Projekt 0{index + 1}
                </div>
                <EditableText id={item.id} table="gallery" field="title" element="h3" className="text-4xl md:text-5xl font-serif text-ink" />
                <EditableText id={item.id} table="gallery" field="description" className="text-ink/70 text-lg leading-relaxed font-serif italic" />
                
                <div className="pt-6">
                  <Link to={`/galerii/${item.id}`} className="btn-primary inline-flex items-center space-x-2">
                    <span>Vaata lähemalt</span>
                    <ChevronRight size={18} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ContactForm = () => {
  const { data } = useContext(AdminContext);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    // Simulate sending
    setTimeout(() => {
      setIsSending(false);
      setIsSubmitted(true);
    }, 1500);
  };

  if (isSubmitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12"
      >
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
          <Check size={32} />
        </div>
        <h4 className="text-2xl font-serif">Täname!</h4>
        <p className="text-ink/60">Teie sõnum on kätte saadud. Võtame Teiega ühendust esimesel võimalusel.</p>
        <button 
          onClick={() => setIsSubmitted(false)}
          className="text-accent hover:underline text-sm font-medium pt-4"
        >
          Saada uus sõnum
        </button>
      </motion.div>
    );
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="text-xs uppercase tracking-widest font-medium text-ink/50">Nimi</label>
          <input type="text" className="input-field" placeholder="Teie nimi" required />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest font-medium text-ink/50">E-post</label>
          <input type="email" className="input-field" placeholder="Teie e-post" required />
        </div>
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest font-medium text-ink/50">Teenus</label>
        <select className="input-field appearance-none" required>
          <option value="">Valige teenus</option>
          {data?.services.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
        </select>
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest font-medium text-ink/50">Sõnum</label>
        <textarea rows={4} className="input-field resize-none" placeholder="Kuidas saame Teid aidata?" required></textarea>
      </div>
      <button 
        type="submit" 
        disabled={isSending}
        className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50"
      >
        {isSending ? (
          <>
            <Loader2 className="animate-spin" size={18} />
            <span>Saadan...</span>
          </>
        ) : (
          <>
            <span>Saada sõnum</span>
            <ChevronRight size={18} />
          </>
        )}
      </button>
    </form>
  );
};

const Home = () => {
  const { data, isEditing } = useContext(AdminContext);
  const getSetting = (key: string) => data?.settings.find(s => s.key === key)?.value;

  return (
    <>
      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 bg-bg">
          {getSetting('hero_video_url') ? (
            <video 
              autoPlay 
              loop 
              muted 
              playsInline 
              className="w-full h-full object-cover opacity-30 transition-opacity duration-1000"
              key={getSetting('hero_video_url')}
              onCanPlayThrough={(e) => (e.currentTarget.style.opacity = '0.3')}
              style={{ opacity: 0 }}
            >
              <source src={getSetting('hero_video_url')} type="video/mp4" />
            </video>
          ) : (
            <div className="w-full h-full bg-accent/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-bg/50 via-transparent to-bg"></div>
        </div>

        <div className="relative z-10 text-center px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <EditableText id="hero_subtitle" className="text-accent uppercase tracking-[0.3em] text-sm mb-6 font-medium" />
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <EditableText id="hero_title" element="h1" className="text-6xl md:text-8xl font-serif mb-8 leading-tight text-ink" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          >
            <a href="#contact" className="btn-primary inline-block">
              Broneeri konsultatsioon
            </a>
          </motion.div>
        </div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-px h-16 bg-accent/30 mx-auto"></div>
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl border-8 border-white relative z-10 bg-white">
              <EditableImage category="about" className="w-full h-full object-cover" />
            </div>
            {/* Responsive decorative frame */}
            <div className="absolute inset-0 border-2 border-accent/20 rounded-2xl -z-0 translate-x-3 translate-y-3 md:translate-x-6 md:translate-y-6"></div>
            <div className="absolute -top-4 -left-4 w-20 h-20 md:w-24 md:h-24 bg-accent/10 rounded-full blur-3xl -z-0"></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-accent uppercase tracking-widest text-sm mb-4 font-medium">Meie lugu</h2>
            <EditableText id="about_title" element="h3" className="text-4xl md:text-5xl font-serif mb-8 text-ink" />
            <div className="space-y-6 text-ink/80 leading-relaxed">
              <EditableText id="about_text_1" />
              <EditableText id="about_text_2" />
              <EditableText id="about_quote" className="italic font-serif text-xl text-secondary" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-accent uppercase tracking-widest text-sm mb-4 font-medium">Teenused</h2>
            <h3 className="text-4xl md:text-5xl font-serif text-ink">Mida me pakume</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            {data?.services.filter(s => s.is_published || isEditing).map((service, index) => (
              <motion.div 
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="flex"
              >
                <Link 
                  to={`/teenus/${service.id}`}
                  className={`card flex flex-col items-center text-center group hover:border-accent transition-all duration-500 relative overflow-hidden w-full h-full ${!service.is_published ? 'opacity-50 border-dashed' : ''}`}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight size={20} className="text-accent" />
                  </div>
                  {service.icon === 'Sparkles' && <Sparkles className="w-10 h-10 text-accent mb-6 group-hover:scale-110 transition-transform" />}
                  {service.icon === 'Heart' && <Heart className="w-10 h-10 text-accent mb-6 group-hover:scale-110 transition-transform" />}
                  {service.icon === 'Scissors' && <Scissors className="w-10 h-10 text-accent mb-6 group-hover:scale-110 transition-transform" />}
                  <h4 className="text-2xl font-serif mb-4 text-ink">{service.title}</h4>
                  <p className="text-ink/70 mb-8 flex-grow line-clamp-3">{service.description}</p>
                  <div className="w-full pt-6 border-t border-accent/10 flex flex-col items-center space-y-2">
                    <span className="text-accent font-medium tracking-widest uppercase text-sm">{service.price}</span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-ink/40 group-hover:text-accent transition-colors">Loe lähemalt</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-accent uppercase tracking-widest text-sm mb-4 font-medium">Galerii</h2>
            <h3 className="text-4xl md:text-5xl font-serif text-ink">Meie tööd</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-10 md:gap-16">
            {data?.gallery.map((image, index) => (
              <motion.div 
                key={image.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative group"
              >
                <Link to="/galerii" className="block">
                  {/* Responsive decorative background frame */}
                  <div className="absolute inset-0 border-2 border-accent/20 rounded-2xl translate-x-2 translate-y-2 md:translate-x-4 md:translate-y-4 transition-transform duration-500 group-hover:translate-x-1 group-hover:translate-y-1"></div>
                  
                  <div className="relative aspect-[3/4] overflow-hidden cursor-pointer rounded-2xl shadow-md group-hover:shadow-2xl transition-all duration-500 group-hover:-translate-y-2 bg-white z-10">
                    <EditableImage id={image.id} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                      <div className="w-14 h-14 border border-white/50 rounded-full flex items-center justify-center text-white backdrop-blur-sm bg-white/10">
                        <Sparkles size={24} />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link to="/galerii" className="btn-primary inline-flex items-center space-x-2">
              <span>Vaata kõiki töid</span>
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-accent uppercase tracking-widest text-sm mb-4 font-medium">Kontakt</h2>
              <h3 className="text-4xl md:text-5xl font-serif mb-8 text-ink">Võtke meiega ühendust</h3>
              <p className="text-ink/70 mb-12">
                Oleme siin, et aidata Teil luua midagi erilist. Täitke vorm või helistage meile, et leppida kokku esimene konsultatsioon.
              </p>

              <div className="space-y-8">
                <div className="flex items-start space-x-4">
                  <MapPin className="text-accent shrink-0" size={20} />
                  <div>
                    <p className="font-medium text-ink uppercase tracking-widest text-xs mb-1">Aadress</p>
                    <p className="text-ink/70">Vanalinna tänav 12, Tallinn, Eesti</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Phone className="text-accent shrink-0" size={20} />
                  <div>
                    <p className="font-medium text-ink uppercase tracking-widest text-xs mb-1">Telefon</p>
                    <p className="text-ink/70">+372 555 1234</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Mail className="text-accent shrink-0" size={20} />
                  <div>
                    <p className="font-medium text-ink uppercase tracking-widest text-xs mb-1">E-post</p>
                    <p className="text-ink/70">info@hobeniit.ee</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Clock className="text-accent shrink-0" size={20} />
                  <div>
                    <p className="font-medium text-ink uppercase tracking-widest text-xs mb-1">Tööajad</p>
                    <p className="text-ink/70">E–R: 10:00 – 18:00<br />L: Kokkuleppel</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-white p-10 shadow-sm border border-black/5"
            >
              <ContactForm />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

const VeoGenerator = () => {
  const { isAdmin } = useContext(AdminContext);
  const [isOpen, setIsOpen] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  if (!isAdmin) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateVideo = async () => {
    if (!image) return;

    try {
      setIsGenerating(true);
      setStatus('Kontrollin API võtit...');

      // @ts-ignore
      if (!(await window.aistudio.hasSelectedApiKey())) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }

      setStatus('Alustan video genereerimist (see võib võtta paar minutit)...');
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];

      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || 'Animate this elegant tailor-made clothing',
        image: {
          imageBytes: base64Data,
          mimeType: mimeType,
        },
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        setStatus('Genereerin videot... Palun oodake.');
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({operation: operation});
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': process.env.GEMINI_API_KEY!,
          },
        });
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
        setStatus('Video on valmis!');
      }
    } catch (error: any) {
      console.error('Veo error:', error);
      setStatus(`Viga: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 bg-accent text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform z-[60]"
        title="Genereeri video"
      >
        <Video size={20} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-2xl p-8 rounded-xl shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-serif">Animeeri oma looming</h2>
                <button onClick={() => setIsOpen(false)}><X /></button>
              </div>

              <div className="space-y-6">
                <div className="border-2 border-dashed border-accent/20 rounded-lg p-8 text-center">
                  {image ? (
                    <div className="relative inline-block">
                      <img src={image} className="max-h-64 rounded shadow-md" />
                      <button 
                        onClick={() => setImage(null)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center">
                      <Upload className="text-accent mb-2" size={40} />
                      <span className="text-sm text-ink/60">Laadi üles foto rõivast</span>
                      <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                    </label>
                  )}
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest font-medium text-ink/50 block mb-2">Kirjeldus (vabatahtlik)</label>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="nt: Elegantne kleit lehvimas tuules..."
                    className="w-full border-b border-black/10 p-2 outline-none focus:border-accent transition-colors"
                    rows={2}
                  />
                </div>

                {status && (
                  <p className="text-sm text-accent italic text-center">{status}</p>
                )}

                {videoUrl && (
                  <div className="rounded-lg overflow-hidden shadow-lg bg-black aspect-video">
                    <video src={videoUrl} controls className="w-full h-full" autoPlay loop />
                  </div>
                )}

                <button 
                  onClick={generateVideo}
                  disabled={!image || isGenerating}
                  className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      <span>Genereerin...</span>
                    </>
                  ) : (
                    <>
                      <Play size={20} />
                      <span>Genereeri video</span>
                    </>
                  )}
                </button>
                
                <p className="text-[10px] text-ink/40 text-center">
                  Video genereerimine kasutab Google Veo mudelit. Teenuse kasutamiseks on vajalik tasuline Google Cloud projekt. 
                  <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline ml-1">Loe lähemalt</a>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const AdminPanel = () => {
  const { isAdmin, setIsAdmin, isEditing, setIsEditing, data, refreshData } = useContext(AdminContext);
  const [activeTab, setActiveTab] = useState<'content' | 'media' | 'settings'>('content');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [editingService, setEditingService] = useState<any>(null);

  if (!isAdmin) return (
    <button 
      onClick={() => setIsAdmin(true)}
      className="fixed bottom-4 right-4 bg-ink/10 text-ink/20 hover:text-ink p-2 rounded-full transition-all z-[60]"
    >
      <SettingsIcon size={16} />
    </button>
  );

  const handleAddMedia = async () => {
    if (!newMediaUrl) return;
    await fetch('/api/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: newMediaUrl, alt: 'Uus pilt', category: 'gallery' }),
    });
    setNewMediaUrl('');
    refreshData();
  };

  const toggleGallery = async (id: number) => {
    await fetch('/api/gallery/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ media_id: id }),
    });
    refreshData();
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingService),
    });
    setEditingService(null);
    refreshData();
  };

  const handleDeleteService = async (id: number) => {
    if (!confirm('Kas oled kindel, et soovid selle teenuse kustutada?')) return;
    await fetch(`/api/services/${id}`, { method: 'DELETE' });
    refreshData();
  };

  const toggleServicePublish = async (service: any) => {
    await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...service, is_published: !service.is_published }),
    });
    refreshData();
  };

  const handleDeleteMedia = async (id: number) => {
    if (!confirm('Kas oled kindel, et soovid selle pildi meediateegist kustutada? See eemaldab pildi ka kõigist galeriidest.')) return;
    await fetch(`/api/media/${id}`, { method: 'DELETE' });
    refreshData();
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end">
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white shadow-2xl border border-black/10 rounded-xl p-6 mb-4 w-80 md:w-96 max-h-[70vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-serif">Halduspaneel</h2>
              <button onClick={() => setIsEditing(false)}><X size={20} /></button>
            </div>

            <div className="flex space-x-2 mb-6 border-b border-black/5 pb-2">
              {(['content', 'media', 'settings'] as const).map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-xs uppercase tracking-widest px-3 py-1 rounded-full ${activeTab === tab ? 'bg-accent text-white' : 'text-ink/50'}`}
                >
                  {tab === 'content' ? 'Sisu' : tab === 'media' ? 'Meedia' : 'Seaded'}
                </button>
              ))}
            </div>

            {activeTab === 'content' && (
              <div className="space-y-4">
                <p className="text-xs text-ink/50 italic">Kasuta lehel olevaid pliiatsi ikoone tekstide muutmiseks.</p>
                <div className="pt-4 border-t border-black/5">
                  <h4 className="text-sm font-medium mb-2 uppercase tracking-widest">Teenused</h4>
                  {data?.services.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-2 hover:bg-bg rounded">
                      <span className={`text-sm truncate ${!s.is_published ? 'opacity-30' : ''}`}>{s.title}</span>
                      <div className="flex space-x-2">
                        <button onClick={() => setEditingService(s)} className="text-accent"><Edit2 size={14} /></button>
                        <button onClick={() => toggleServicePublish(s)} className={s.is_published ? 'text-accent' : 'text-ink/20'}>
                          {s.is_published ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>
                        <button onClick={() => handleDeleteService(s.id)} className="text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => setEditingService({ title: '', description: '', price: '', icon: 'Sparkles', is_published: 1 })}
                    className="mt-2 w-full py-2 border border-dashed border-accent text-accent text-xs flex items-center justify-center space-x-1"
                  >
                    <Plus size={14} /> <span>Lisa teenus</span>
                  </button>
                </div>
              </div>
            )}

            <AnimatePresence>
              {editingService && (
                <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white w-full max-w-md p-6 rounded-xl shadow-2xl"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-serif">{editingService.id ? 'Muuda teenust' : 'Lisa teenus'}</h3>
                      <button onClick={() => setEditingService(null)}><X /></button>
                    </div>
                    <form onSubmit={handleSaveService} className="space-y-4">
                      <div>
                        <label className="text-xs uppercase tracking-widest text-ink/50 block mb-1">Pealkiri</label>
                        <input 
                          type="text" 
                          value={editingService.title} 
                          onChange={e => setEditingService({...editingService, title: e.target.value})}
                          className="w-full border-b border-black/10 p-1 outline-none focus:border-accent"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-widest text-ink/50 block mb-1">Kirjeldus</label>
                        <textarea 
                          value={editingService.description} 
                          onChange={e => setEditingService({...editingService, description: e.target.value})}
                          className="w-full border-b border-black/10 p-1 outline-none focus:border-accent resize-none"
                          rows={3}
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-widest text-ink/50 block mb-1">Pikk kirjeldus (teenuse lehel)</label>
                        <textarea
                          value={editingService.long_description || ''}
                          onChange={e => setEditingService({...editingService, long_description: e.target.value})}
                          className="w-full border-b border-black/10 p-1 outline-none focus:border-accent resize-none"
                          rows={6}
                          placeholder="Tühi rida lõigete vahel. Näit: Esimene lõik...\n\nTeine lõik..."
                        />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-widest text-ink/50 block mb-1">Hind</label>
                        <input
                          type="text"
                          value={editingService.price}
                          onChange={e => setEditingService({...editingService, price: e.target.value})}
                          className="w-full border-b border-black/10 p-1 outline-none focus:border-accent"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-widest text-ink/50 block mb-1">Ikoon</label>
                        <select 
                          value={editingService.icon} 
                          onChange={e => setEditingService({...editingService, icon: e.target.value})}
                          className="w-full border-b border-black/10 p-1 outline-none focus:border-accent"
                        >
                          <option value="Sparkles">Sparkles</option>
                          <option value="Heart">Heart</option>
                          <option value="Scissors">Scissors</option>
                        </select>
                      </div>
                      <button type="submit" className="btn-primary w-full mt-4">Salvesta</button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {activeTab === 'media' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium mb-2 uppercase tracking-widest">Lisa uus pilt</h4>
                  <div className="flex space-x-2">
                    <input 
                      type="text" 
                      placeholder="Unsplash URL" 
                      className="flex-grow text-xs border-b border-black/10 p-1 outline-none"
                      value={newMediaUrl}
                      onChange={(e) => setNewMediaUrl(e.target.value)}
                    />
                    <button onClick={handleAddMedia} className="bg-accent text-white p-1 rounded"><Plus size={16} /></button>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-2 uppercase tracking-widest">Meediateek</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {data?.media.map(m => {
                      const inGallery = data.gallery.some(g => g.media_id === m.id);
                      return (
                        <div key={m.id} className="relative group aspect-square">
                          <img src={m.url} className="w-full h-full object-cover rounded" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all rounded flex flex-col items-center justify-center space-y-2">
                            <button 
                              onClick={() => toggleGallery(m.id)}
                              className={`p-1 rounded-full ${inGallery ? 'bg-accent text-white' : 'bg-white text-accent'}`}
                              title={inGallery ? "Eemalda galeriist" : "Lisa galeriisse"}
                            >
                              {inGallery ? <Check size={14} /> : <Plus size={14} />}
                            </button>
                            <button 
                              onClick={() => handleDeleteMedia(m.id)}
                              className="p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                              title="Kustuta meediateegist"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          {inGallery && <div className="absolute top-1 right-1 bg-accent text-white rounded-full p-0.5"><Check size={8} /></div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-4">
                {data?.settings.map(s => (
                  <div key={s.key}>
                    <label className="text-xs uppercase tracking-widest text-ink/50 block mb-1">{s.key}</label>
                    <div className="flex items-center space-x-2">
                      <input 
                        type={s.key.includes('color') ? 'color' : 'text'} 
                        defaultValue={s.value} 
                        onChange={(e) => {
                          // We could update locally but for simplicity we'll just use the save button
                        }}
                        id={`setting-${s.key}`}
                        className="flex-grow text-sm border-b border-black/10 p-1 outline-none"
                      />
                      <button 
                        onClick={async () => {
                          const input = document.getElementById(`setting-${s.key}`) as HTMLInputElement;
                          await fetch('/api/settings', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ key: s.key, value: input.value }),
                          });
                          refreshData();
                        }}
                        className="text-accent"
                      >
                        <Save size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex space-x-2">
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`shadow-lg p-3 rounded-full transition-all ${isEditing ? 'bg-accent text-white' : 'bg-white text-accent'}`}
        >
          {isEditing ? <Check size={20} /> : <Edit2 size={20} />}
        </button>
        <button 
          onClick={() => setIsAdmin(false)}
          className="bg-red-500 text-white shadow-lg p-3 rounded-full"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

// --- Main App ---

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    } else {
      const id = hash.replace('#', '');
      const scrollToElement = () => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      };

      // Try immediately
      if (!scrollToElement()) {
        // If not found, it might be mounting. Try a few times.
        let attempts = 0;
        const interval = setInterval(() => {
          attempts++;
          if (scrollToElement() || attempts > 10) {
            clearInterval(interval);
          }
        }, 100);
        return () => clearInterval(interval);
      }
    }
  }, [pathname, hash]);
  
  return null;
};

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/data');
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (error) return (
    <div className="h-screen flex flex-col items-center justify-center font-serif text-red-500 p-10 text-center">
      <h1 className="text-2xl mb-4">Viga andmete laadimisel</h1>
      <p className="mb-6">{error}</p>
      <button onClick={fetchData} className="btn-primary">Proovi uuesti</button>
    </div>
  );

  if (!data) return <div className="h-screen flex items-center justify-center font-serif italic text-accent">Laadimine...</div>;

  return (
    <AdminContext.Provider value={{ isAdmin, setIsAdmin, isEditing, setIsEditing, data, refreshData: fetchData }}>
      <BrowserRouter>
        <ScrollToTop />
        <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/teenus/:id" element={<ServicePage />} />
              <Route path="/galerii" element={<GalleryPage />} />
              <Route path="/galerii/:id" element={<WorkDetailPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Layout>
      </BrowserRouter>
    </AdminContext.Provider>
  );
}
