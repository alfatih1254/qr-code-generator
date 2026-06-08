import React, { useState, useEffect, useRef } from 'react';
import { 
  QrCode, 
  Wifi, 
  Mail, 
  Link as LinkIcon, 
  AlignLeft, 
  Phone, 
  UserRound, 
  MessageSquareCode, 
  MessageSquare,
  Download, 
  Copy, 
  Trash2, 
  History, 
  Sparkles, 
  Upload, 
  X, 
  Check, 
  RotateCcw, 
  Info, 
  Sliders, 
  Palette, 
  Image as ImageIcon,
  ExternalLink,
  Save,
  Share2
} from 'lucide-react';
import QRCode from 'qrcode';

// interfaces
interface QRConfig {
  type: 'text' | 'url' | 'wifi' | 'whatsapp' | 'email' | 'contact' | 'phone' | 'sms';
  
  // input data
  textValue: string;
  urlValue: string;
  
  // wifi
  wifiSsid: string;
  wifiPass: string;
  wifiEnc: 'WPA' | 'WEP' | 'nopass';
  wifiHidden: boolean;
  
  // whatsapp
  waPhone: string;
  waText: string;
  
  // email
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  
  // contact vcard
  vcardFirstName: string;
  vcardLastName: string;
  vcardOrg: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardUrl: string;
  
  // phone & sms
  phoneNo: string;
  smsPhone: string;
  smsText: string;

  // design settings
  darkColor: string;
  lightColor: string;
  margin: number;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  width: number;
  logoPreset: 'none' | 'wifi' | 'whatsapp' | 'link' | 'email' | 'heart' | 'custom';
  customLogoSrc: string | null;
  logoSizePercent: number; // 10% to 30%
}

interface HistoryItem {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  encodedText: string;
  timestamp: number;
  config: QRConfig;
}

const PRESET_COLORS = [
  { name: 'Classic Black', dark: '#000000', light: '#ffffff' },
  { name: 'Emerald Forest', dark: '#064e3b', light: '#f0fdf4' },
  { name: 'Royal Indigo', dark: '#1e3a8a', light: '#eff6ff' },
  { name: 'Crimson Rose', dark: '#881337', light: '#fff1f2' },
  { name: 'Amber Sand', dark: '#78350f', light: '#fef3c7' },
  { name: 'Deep Slate', dark: '#1e293b', light: '#f8fafc' },
];

const PRESET_LOGOS = [
  {
    id: 'wifi',
    name: 'Wi-Fi',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%233b82f6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h.01"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 13a10 10 0 0 1 14 0"/><path d="M1.5 9.5a15 15 0 0 1 21 0"/></svg>`
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2322c55e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
  },
  {
    id: 'link',
    name: 'Tautan',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%236366f1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
  },
  {
    id: 'email',
    name: 'Email',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%23f43f5e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`
  },
  {
    id: 'heart',
    name: 'Favorit',
    svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%23ec4899" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`
  }
];

const INITIAL_CONFIG: QRConfig = {
  type: 'url',
  textValue: 'Halo dari Generator QR!',
  urlValue: 'https://google.com',
  wifiSsid: 'My Home WiFi',
  wifiPass: 'password123',
  wifiEnc: 'WPA',
  wifiHidden: false,
  waPhone: '628123456789',
  waText: 'Halo! Saya tertarik dengan produk Anda.',
  emailTo: 'alamat@email.com',
  emailSubject: 'Pertanyaan Layanan',
  emailBody: 'Halo, saya ingin menanyakan...',
  vcardFirstName: 'Budi',
  vcardLastName: 'Pratama',
  vcardOrg: 'Kreasi Mandiri',
  vcardPhone: '081234567890',
  vcardEmail: 'budi@kreasi.com',
  vcardUrl: 'www.kreasi.com',
  phoneNo: '081234567890',
  smsPhone: '081234567890',
  smsText: 'Halo, ini kode QR rahasia.',
  darkColor: '#000000',
  lightColor: '#ffffff',
  margin: 4,
  errorCorrectionLevel: 'Q',
  width: 512,
  logoPreset: 'none',
  customLogoSrc: null,
  logoSizePercent: 20
};

export default function App() {
  const [config, setConfig] = useState<QRConfig>(INITIAL_CONFIG);
  const [encodedText, setEncodedText] = useState<string>('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'text' | 'design'>('text');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('qr_generator_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Gagal membaca riwayat dari local storage', e);
    }
  }, []);

  const saveHistoryToLocalStorage = (newHistory: HistoryItem[]) => {
    try {
      localStorage.setItem('qr_generator_history', JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (e) {
      console.error('Gagal menyimpan riwayat ke local storage', e);
    }
  };

  const getFriendlyTypeName = (type: QRConfig['type']) => {
    switch (type) {
      case 'url': return 'Tautan Web';
      case 'text': return 'Teks Biasa';
      case 'wifi': return 'Jaringan Wi-Fi';
      case 'whatsapp': return 'Pesan WhatsApp';
      case 'email': return 'Email Surat';
      case 'contact': return 'Kontak vCard';
      case 'phone': return 'Nomor Telepon';
      case 'sms': return 'Pesan SMS';
      default: return 'QR';
    }
  };

  const escapeWifiField = (field: string) => {
    return field.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/:/g, '\\:').replace(/,/g, '\\,');
  };

  // Compute text to encode based on config
  useEffect(() => {
    let result = '';
    switch (config.type) {
      case 'url': {
        let url = config.urlValue.trim();
        if (url) {
          if (!/^https?:\/\//i.test(url) && !/^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?$/i.test(url)) {
            // standard raw URL string
          } else if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
          }
        }
        result = url;
        break;
      }
      case 'text':
        result = config.textValue;
        break;
      case 'wifi': {
        const ssid = config.wifiSsid;
        const pass = config.wifiPass;
        const enc = config.wifiEnc;
        const hidden = config.wifiHidden;
        result = `WIFI:S:${escapeWifiField(ssid)};T:${enc};P:${escapeWifiField(pass)};H:${hidden ? 'true' : 'false'};;`;
        break;
      }
      case 'whatsapp': {
        let phone = config.waPhone.replace(/\D/g, '');
        if (phone.startsWith('0')) {
          phone = '62' + phone.substring(1);
        }
        const text = encodeURIComponent(config.waText);
        result = `https://wa.me/${phone}${text ? `?text=${text}` : ''}`;
        break;
      }
      case 'email': {
        const mailto = config.emailTo.trim();
        const subject = encodeURIComponent(config.emailSubject);
        const body = encodeURIComponent(config.emailBody);
        result = `mailto:${mailto}?subject=${subject}&body=${body}`;
        break;
      }
      case 'contact': {
        const fn = `${config.vcardFirstName} ${config.vcardLastName}`.trim();
        result = [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${config.vcardLastName};${config.vcardFirstName};;;`,
          fn ? `FN:${fn}` : '',
          config.vcardOrg ? `ORG:${config.vcardOrg}` : '',
          config.vcardPhone ? `TEL;TYPE=CELL:${config.vcardPhone}` : '',
          config.vcardEmail ? `EMAIL;TYPE=PREF,INTERNET:${config.vcardEmail}` : '',
          config.vcardUrl ? `URL:${config.vcardUrl}` : '',
          'END:VCARD'
        ].filter(Boolean).join('\n');
        break;
      }
      case 'phone': {
        const phone = config.phoneNo.replace(/\D/g, '');
        result = `tel:${phone}`;
        break;
      }
      case 'sms': {
        const phone = config.smsPhone.replace(/\D/g, '');
        const text = config.smsText;
        result = `SMSTO:${phone}:${text}`;
        break;
      }
    }
    setEncodedText(result);
    setSaved(false); // Reset saved badge when value changes
  }, [config]);

  // Render QR Code to main canvas
  useEffect(() => {
    if (!canvasRef.current || !encodedText) return;

    const render = async () => {
      try {
        const canvas = canvasRef.current!;
        
        // Generate baseline QR on canvas
        await QRCode.toCanvas(canvas, encodedText, {
          width: config.width,
          margin: config.margin,
          color: {
            dark: config.darkColor,
            light: config.lightColor
          },
          errorCorrectionLevel: config.errorCorrectionLevel
        });

        // Overlay Logo if requested
        let logoToDraw: string | null = null;
        if (config.logoPreset !== 'none') {
          if (config.logoPreset === 'custom' && config.customLogoSrc) {
            logoToDraw = config.customLogoSrc;
          } else {
            const presetMatched = PRESET_LOGOS.find(p => p.id === config.logoPreset);
            if (presetMatched) {
              logoToDraw = presetMatched.svg;
            }
          }
        }

        if (logoToDraw) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const img = new Image();
            img.src = logoToDraw;
            await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = reject;
            });

            const canvasSize = canvas.width;
            const logoSize = (canvasSize * config.logoSizePercent) / 100;
            const x = (canvasSize - logoSize) / 2;
            const y = (canvasSize - logoSize) / 2;

            // Draw clean background block for logo (avoid blending with code pixels)
            ctx.fillStyle = config.lightColor;
            const pad = logoSize * 0.15;
            const radius = logoSize * 0.15;

            // Rounded rectangle path for logo backdrop
            ctx.beginPath();
            ctx.moveTo(x - pad + radius, y - pad);
            ctx.lineTo(x + logoSize + pad - radius, y - pad);
            ctx.quadraticCurveTo(x + logoSize + pad, y - pad, x + logoSize + pad, y - pad + radius);
            ctx.lineTo(x + logoSize + pad, y + logoSize + pad - radius);
            ctx.quadraticCurveTo(x + logoSize + pad, y + logoSize + pad, x + logoSize + pad - radius, y + logoSize + pad);
            ctx.lineTo(x - pad + radius, y + logoSize + pad);
            ctx.quadraticCurveTo(x - pad, y + logoSize + pad, x - pad, y + logoSize + pad - radius);
            ctx.lineTo(x - pad, y - pad + radius);
            ctx.quadraticCurveTo(x - pad, y - pad, x - pad + radius, y - pad);
            ctx.closePath();
            ctx.fill();

            // Draw image itself
            ctx.drawImage(img, x, y, logoSize, logoSize);
          }
        }
      } catch (err) {
        console.error('Error drawing QR Code canvas', err);
      }
    };

    render();
  }, [encodedText, config.darkColor, config.lightColor, config.margin, config.errorCorrectionLevel, config.logoPreset, config.customLogoSrc, config.logoSizePercent]);

  // Show customized floating notifications
  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Download actions
  const downloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `qrcode_${config.type}_${Date.now()}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast('Berhasil mengunduh gambar QR PNG!');
    } catch (e) {
      console.error(e);
      triggerToast('Gagal mengunduh PNG. Silakan coba klik kanan pada gambar preview.', 'error');
    }
  };

  const downloadJPEG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/jpeg', 0.9);
      const link = document.createElement('a');
      link.download = `qrcode_${config.type}_${Date.now()}.jpg`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast('Berhasil mengunduh QR JPEG!');
    } catch (e) {
      console.error(e);
      triggerToast('Gagal mengunduh JPEG.', 'error');
    }
  };

  const downloadSVG = async () => {
    if (!encodedText) return;
    try {
      const rawSvg = await QRCode.toString(encodedText, {
        margin: config.margin,
        color: {
          dark: config.darkColor,
          light: config.lightColor
        },
        errorCorrectionLevel: config.errorCorrectionLevel,
        type: 'svg'
      });
      
      const blob = new Blob([rawSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `qrcode_${config.type}_${Date.now()}.svg`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerToast('Berhasil mengunduh format vector SVG!');
    } catch (e) {
      console.error(e);
      triggerToast('Gagal mengunduh SVG.', 'error');
    }
  };

  // Clipboard copy
  const handleCopy = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            triggerToast('Berhasil menyalin gambar kode QR ke papan klip!');
          } catch (clipError) {
            // fallback: copy base64 dataURI or encoded text
            await navigator.clipboard.writeText(encodedText);
            triggerToast('Disalin sebagai teks mentah (Papan klip tidak mendukung gambar langsung).');
          }
        }
      });
    } catch (e) {
      console.error(e);
      triggerToast('Gagal menyalin gambar.', 'error');
    }
  };

  // Saved presets logic
  const handleSaveToHistory = () => {
    if (!encodedText.trim()) return;
    
    // Generate description for history entry based on fields
    let titlePath = 'Konten';
    let subtitlePath = encodedText;

    switch (config.type) {
      case 'url':
        titlePath = 'Tautan Web';
        subtitlePath = config.urlValue;
        break;
      case 'text':
        titlePath = 'Teks';
        subtitlePath = config.textValue.length > 30 ? `${config.textValue.substring(0, 30)}...` : config.textValue;
        break;
      case 'wifi':
        titlePath = `Wi-Fi: ${config.wifiSsid}`;
        subtitlePath = `Sandi: ${config.wifiPass ? '••••••••' : 'Tanpa Sandi'}`;
        break;
      case 'whatsapp':
        titlePath = `WhatsApp: ${config.waPhone}`;
        subtitlePath = config.waText.length > 25 ? `${config.waText.substring(0, 25)}...` : config.waText;
        break;
      case 'email':
        titlePath = `Email: ${config.emailTo}`;
        subtitlePath = config.emailSubject;
        break;
      case 'contact':
        titlePath = `vCard: ${config.vcardFirstName} ${config.vcardLastName}`;
        subtitlePath = config.vcardPhone || config.vcardEmail;
        break;
      case 'phone':
        titlePath = `Telepon`;
        subtitlePath = config.phoneNo;
        break;
      case 'sms':
        titlePath = `SMS ke ${config.smsPhone}`;
        subtitlePath = config.smsText.length > 25 ? `${config.smsText.substring(0, 25)}...` : config.smsText;
        break;
    }

    // Check if duplicate ID exists or add new
    const item: HistoryItem = {
      id: Date.now().toString(),
      title: titlePath,
      subtitle: subtitlePath,
      type: config.type,
      config: { ...config },
      encodedText,
      timestamp: Date.now()
    };

    const newHistory = [item, ...history.filter(h => h.encodedText !== encodedText)].slice(0, 15);
    saveHistoryToLocalStorage(newHistory);
    setSaved(true);
    triggerToast('Riwayat QR berhasil disimpan!');
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setConfig({ ...item.config });
    triggerToast(`Memuat data: ${item.title}`);
  };

  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    saveHistoryToLocalStorage(updated);
    triggerToast('Item riwayat dihapus.');
  };

  const handleClearAllHistory = () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua riwayat pembuatan?')) {
      saveHistoryToLocalStorage([]);
      triggerToast('Seluruh riwayat berhasil dikosongkan.');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setConfig(prev => ({
          ...prev,
          logoPreset: 'custom',
          customLogoSrc: event.target?.result as string
        }));
        triggerToast('Logo kustom berhasil diunggah!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setConfig(prev => ({
          ...prev,
          logoPreset: 'custom',
          customLogoSrc: event.target?.result as string
        }));
        triggerToast('Logo kustom berhasil diletakkan!');
      };
      reader.readAsDataURL(file);
    } else {
      triggerToast('Hanya dapat mengunggah file gambar.', 'error');
    }
  };

  const handleReset = () => {
    setConfig({
      ...INITIAL_CONFIG,
      darkColor: '#000000',
      lightColor: '#ffffff'
    });
    triggerToast('Pengaturan telah diatur ulang ke awal.');
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-800 font-sans antialiased pb-20 selection:bg-emerald-100 select-active">
      {/* Toast Notification Container */}
      {toast && (
        <div id="toast-notification" className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-xl transition-all duration-300 animate-slide-down ${
          toast.type === 'success' ? 'bg-slate-900 text-white' : 'bg-rose-600 text-white'
        }`}>
          {toast.type === 'success' ? <Check className="w-5 height-5 text-emerald-400" /> : <Info className="w-5 height-5 text-white" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Modern, Minimalistic Header */}
      <header id="header-section" className="bg-white border-b border-slate-100 py-6 px-4 mb-8 sticky top-0 z-40 backdrop-blur-md bg-white/95">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shadow-inner inline-flex items-center justify-center">
              <QrCode id="icon-qrcode" className="w-8 h-8" />
            </div>
            <div>
              <h1 id="app-title" className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">QR Code Generator</h1>
              <p id="app-subtitle" className="text-xs md:text-sm text-slate-500 mt-0.5">Pembuat kode QR instan berkualitas tinggi, gratis tanpa batas</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              id="reset-btn"
              onClick={handleReset}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg hover:text-slate-900 transition-colors inline-flex items-center gap-2 border border-slate-200"
              title="Atur ulang seluruh input"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-View Layout */}
      <main id="main-content" className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE: CONFIG MODULES */}
          <section id="config-panel" className="lg:col-span-7 space-y-6">
            
            {/* Navigasi Tab (Data vs Desain) */}
            <div id="tabs-container" className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-sm">
              <button
                id="tab-btn-data"
                onClick={() => setActiveTab('text')}
                className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'text' 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <AlignLeft className="w-4 h-4 text-emerald-600" />
                1. Tipe Informasi
              </button>
              <button
                id="tab-btn-design"
                onClick={() => setActiveTab('design')}
                className={`flex-1 py-3 text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'design' 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Palette className="w-4 h-4 text-emerald-600" />
                2. Desain & Kustomisasi
              </button>
            </div>

            {/* CARD 1: INPUT DATA (Tipe Informasi) */}
            {activeTab === 'text' && (
              <div id="data-input-card" className="bg-white rounded-2xl border border-slate-100 shadow-md p-6 space-y-6 transition-all">
                <div>
                  <h3 className="text-md font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">1</span>
                    Pilih Kategori Informasi
                  </h3>
                  
                  {/* Grid Icon Tipe */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { id: 'url', label: 'Tautan Web', icon: LinkIcon, color: 'text-blue-500 bg-blue-50 hover:bg-blue-100/70' },
                      { id: 'text', label: 'Teks Biasa', icon: AlignLeft, color: 'text-slate-600 bg-slate-50 hover:bg-slate-100/70' },
                      { id: 'wifi', label: 'Wi-Fi', icon: Wifi, color: 'text-indigo-500 bg-indigo-50 hover:bg-indigo-100/70' },
                      { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquareCode, color: 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100/70' },
                      { id: 'email', label: 'Email', icon: Mail, color: 'text-rose-500 bg-rose-50 hover:bg-rose-100/70' },
                      { id: 'contact', label: 'Kontak vCard', icon: UserRound, color: 'text-violet-500 bg-violet-50 hover:bg-violet-100/70' },
                      { id: 'phone', label: 'Telepon', icon: Phone, color: 'text-cyan-500 bg-cyan-50 hover:bg-cyan-100/70' },
                      { id: 'sms', label: 'SMS', icon: MessageSquare, color: 'text-amber-500 bg-amber-50 hover:bg-amber-100/70' }
                    ].map((t) => {
                      const Icon = t.icon;
                      const isActive = config.type === t.id;
                      return (
                        <button
                          key={t.id}
                          id={`type-selection-${t.id}`}
                          onClick={() => setConfig(prev => ({ ...prev, type: t.id as QRConfig['type'] }))}
                          aria-label={`Pilih kategori ${t.label}`}
                          className={`flex flex-col items-center gap-2.5 p-3 rounded-xl border-2 transition-all ${
                            isActive 
                              ? 'border-emerald-600 bg-emerald-50/40 text-emerald-950 shadow-sm' 
                              : 'border-slate-100 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <div className={`p-2.5 rounded-lg transition-transform ${t.color}`}>
                            <Icon className="w-5 h-5 stroke-[2.3]" />
                          </div>
                          <span className="text-xs font-semibold">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Bagian Edit Input Sesuai Tipe */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wider">Isi Detail Informasi ({getFriendlyTypeName(config.type)})</h3>
                  
                  {/* INPUT: URL */}
                  {config.type === 'url' && (
                    <div id="form-group-url" className="space-y-2">
                      <label htmlFor="url-input" className="block text-sm font-semibold text-slate-700">URL / Tautan Utama</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <LinkIcon className="h-5 w-5" />
                        </div>
                        <input
                          id="url-input"
                          type="text"
                          required
                          value={config.urlValue}
                          onChange={(e) => setConfig(prev => ({ ...prev, urlValue: e.target.value }))}
                          placeholder="Contoh: www.namawebsite.com"
                          className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                        />
                      </div>
                      <p className="text-xs text-slate-400">Sistem akan otomatis menambahkan protokol aman https:// apabila diperlukan.</p>
                    </div>
                  )}

                  {/* INPUT: TEXT */}
                  {config.type === 'text' && (
                    <div id="form-group-text" className="space-y-2">
                      <label htmlFor="text-input" className="block text-sm font-semibold text-slate-700">Teks atau Catatan</label>
                      <textarea
                        id="text-input"
                        rows={4}
                        required
                        value={config.textValue}
                        onChange={(e) => setConfig(prev => ({ ...prev, textValue: e.target.value }))}
                        placeholder="Ketik teks acak, kode, pemberitahuan, atau catatan di sini..."
                        className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none resize-none"
                      />
                      <p className="text-xs text-slate-400">Cocok untuk informasi statis, memo singkat, atau deklarasi inventori.</p>
                    </div>
                  )}

                  {/* INPUT: WIFI */}
                  {config.type === 'wifi' && (
                    <div id="form-group-wifi" className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="wifi-ssid" className="block text-sm font-semibold text-slate-700">Nama Wi-Fi (SSID)</label>
                        <input
                          id="wifi-ssid"
                          type="text"
                          required
                          value={config.wifiSsid}
                          onChange={(e) => setConfig(prev => ({ ...prev, wifiSsid: e.target.value }))}
                          placeholder="Masukkan nama jaringan Wi-Fi"
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="wifi-pass" className="block text-sm font-semibold text-slate-700">Kata Sandi Wi-Fi</label>
                          <input
                            id="wifi-pass"
                            type="text"
                            value={config.wifiPass}
                            onChange={(e) => setConfig(prev => ({ ...prev, wifiPass: e.target.value }))}
                            placeholder="Sandi jaringan Anda"
                            disabled={config.wifiEnc === 'nopass'}
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </div>
                        
                        <div className="space-y-1.5">
                          <label htmlFor="wifi-enc" className="block text-sm font-semibold text-slate-700">Jenis Enkripsi</label>
                          <select
                            id="wifi-enc"
                            value={config.wifiEnc}
                            onChange={(e) => setConfig(prev => ({ ...prev, wifiEnc: e.target.value as QRConfig['wifiEnc'] }))}
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium shadow-sm outline-none appearance-none"
                          >
                            <option value="WPA">WPA / WPA2 (Umum)</option>
                            <option value="WEP">WEP (Klasik)</option>
                            <option value="nopass">Tanpa Enkripsi / Terbuka</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pt-2">
                        <input
                          id="wifi-hidden"
                          type="checkbox"
                          checked={config.wifiHidden}
                          onChange={(e) => setConfig(prev => ({ ...prev, wifiHidden: e.target.checked }))}
                          className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                        />
                        <label htmlFor="wifi-hidden" className="text-sm font-medium text-slate-600 select-none cursor-pointer">
                          Sembunyikan jaringan Wi-Fi (Hidden SSID)
                        </label>
                      </div>
                    </div>
                  )}

                  {/* INPUT: WHATSAPP */}
                  {config.type === 'whatsapp' && (
                    <div id="form-group-whatsapp" className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="wa-phone" className="block text-sm font-semibold text-slate-700 font-medium">Nomor WhatsApp (dengan kode negara)</label>
                        <div className="flex">
                          <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-500 text-sm font-bold">
                            +
                          </span>
                          <input
                            id="wa-phone"
                            type="tel"
                            required
                            value={config.waPhone}
                            onChange={(e) => setConfig(prev => ({ ...prev, waPhone: e.target.value }))}
                            placeholder="628123456789"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-r-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                        <p className="text-xs text-slate-400">Gunakan format internasional tanpa spasi contoh: 62812xxxxxx (Indonesia: ganti 0 pertama dengan 62)</p>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="wa-text" className="block text-sm font-semibold text-slate-700">Teks Pesan Otomatis (Opsional)</label>
                        <textarea
                          id="wa-text"
                          rows={3}
                          value={config.waText}
                          onChange={(e) => setConfig(prev => ({ ...prev, waText: e.target.value }))}
                          placeholder="Teks yang otomatis ada di handphone pengirim saat memindai kode QR..."
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* INPUT: EMAIL */}
                  {config.type === 'email' && (
                    <div id="form-group-email" className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="email-to" className="block text-sm font-semibold text-slate-700">Alamat Email Penerima</label>
                        <input
                          id="email-to"
                          type="email"
                          required
                          value={config.emailTo}
                          onChange={(e) => setConfig(prev => ({ ...prev, emailTo: e.target.value }))}
                          placeholder="contoh@domain.com"
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="email-subject" className="block text-sm font-semibold text-slate-700">Subjek Surat (Subject)</label>
                        <input
                          id="email-subject"
                          type="text"
                          value={config.emailSubject}
                          onChange={(e) => setConfig(prev => ({ ...prev, emailSubject: e.target.value }))}
                          placeholder="Pekerjaan kustom / Tanya Info"
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="email-body" className="block text-sm font-semibold text-slate-700">Isi Email (Body)</label>
                        <textarea
                          id="email-body"
                          rows={3}
                          value={config.emailBody}
                          onChange={(e) => setConfig(prev => ({ ...prev, emailBody: e.target.value }))}
                          placeholder="Ketik draf isi email tambahan..."
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* INPUT: TELEPON */}
                  {config.type === 'phone' && (
                    <div id="form-group-phone" className="space-y-2">
                      <label htmlFor="phone-no" className="block text-sm font-semibold text-slate-700">Nomor Telepon Utama</label>
                      <input
                        id="phone-no"
                        type="tel"
                        required
                        value={config.phoneNo}
                        onChange={(e) => setConfig(prev => ({ ...prev, phoneNo: e.target.value }))}
                        placeholder="Contoh: 081234567890"
                        className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                      />
                      <p className="text-xs text-slate-400">Saat kode QR dipindai, perangkat pengguna akan otomatis membuka pintasan panggil.</p>
                    </div>
                  )}

                  {/* INPUT: SMS */}
                  {config.type === 'sms' && (
                    <div id="form-group-sms" className="space-y-4">
                      <div className="space-y-1.5">
                        <label htmlFor="sms-phone" className="block text-sm font-semibold text-slate-700">Nomor Telepon Tujuan SMS</label>
                        <input
                          id="sms-phone"
                          type="tel"
                          required
                          value={config.smsPhone}
                          onChange={(e) => setConfig(prev => ({ ...prev, smsPhone: e.target.value }))}
                          placeholder="Contoh: 081234567890"
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="sms-text" className="block text-sm font-semibold text-slate-700">Isi SMS / Pesan Singkat</label>
                        <textarea
                          id="sms-text"
                          rows={3}
                          value={config.smsText}
                          onChange={(e) => setConfig(prev => ({ ...prev, smsText: e.target.value }))}
                          placeholder="Isikan pesan teks otomatis..."
                          className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* INPUT: CONTACT VCARD */}
                  {config.type === 'contact' && (
                    <div id="form-group-contact" className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="vcard-first" className="block text-sm font-semibold text-slate-700">Nama Depan</label>
                          <input
                            id="vcard-first"
                            type="text"
                            required
                            value={config.vcardFirstName}
                            onChange={(e) => setConfig(prev => ({ ...prev, vcardFirstName: e.target.value }))}
                            placeholder="Budi"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="vcard-last" className="block text-sm font-semibold text-slate-700">Nama Belakang</label>
                          <input
                            id="vcard-last"
                            type="text"
                            value={config.vcardLastName}
                            onChange={(e) => setConfig(prev => ({ ...prev, vcardLastName: e.target.value }))}
                            placeholder="Pratama"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="vcard-phone" className="block text-sm font-semibold text-slate-700">Nomor HP / Ponsel</label>
                          <input
                            id="vcard-phone"
                            type="tel"
                            value={config.vcardPhone}
                            onChange={(e) => setConfig(prev => ({ ...prev, vcardPhone: e.target.value }))}
                            placeholder="081234567890"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="vcard-email" className="block text-sm font-semibold text-slate-700">Alamat Email</label>
                          <input
                            id="vcard-email"
                            type="email"
                            value={config.vcardEmail}
                            onChange={(e) => setConfig(prev => ({ ...prev, vcardEmail: e.target.value }))}
                            placeholder="budi@domain.com"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="vcard-org" className="block text-sm font-semibold text-slate-700">Organisasi / Perusahaan</label>
                          <input
                            id="vcard-org"
                            type="text"
                            value={config.vcardOrg}
                            onChange={(e) => setConfig(prev => ({ ...prev, vcardOrg: e.target.value }))}
                            placeholder="Kreasi Mandiri Digital"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="vcard-url" className="block text-sm font-semibold text-slate-700">Halaman Website</label>
                          <input
                            id="vcard-url"
                            type="text"
                            value={config.vcardUrl}
                            onChange={(e) => setConfig(prev => ({ ...prev, vcardUrl: e.target.value }))}
                            placeholder="www.perusahaan.com"
                            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium placeholder-slate-400 shadow-sm outline-none"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-slate-400">vCard adalah standar internasional untuk kartu nama digital. Saat dipindai, kontak langsung tersimpan utuh di buku ponsel pintar.</p>
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* CARD 2: DESAIN & KUSTOMISASI CONTROLS */}
            {activeTab === 'design' && (
              <div id="design-customization-card" className="bg-white rounded-2xl border border-slate-100 shadow-md p-6 space-y-6 animate-fade-in">
                
                {/* 1. Pengaturan Warna */}
                <div id="section-colors" className="space-y-4">
                  <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
                    <Palette className="w-5 h-5 text-emerald-600 stroke-[2.3]" />
                    Atur Palette Warna
                  </h3>
                  
                  {/* Preset Kombinasi Warna */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Preset Warna Desainer</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {PRESET_COLORS.map((pc, idx) => {
                        const isCurrent = config.darkColor === pc.dark && config.lightColor === pc.light;
                        return (
                          <button
                            key={idx}
                            id={`preset-color-${idx}`}
                            onClick={() => setConfig(prev => ({ ...prev, darkColor: pc.dark, lightColor: pc.light }))}
                            className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                              isCurrent 
                                ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600/30' 
                                : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
                            }`}
                          >
                            <div className="flex -space-x-1.5 shadow-sm-inset">
                              <span className="w-5 h-5 rounded-full border border-slate-200" style={{ backgroundColor: pc.dark }} />
                              <span className="w-5 h-5 rounded-full border border-slate-200" style={{ backgroundColor: pc.light }} />
                            </div>
                            <span className="text-[11px] font-bold text-slate-700 truncate">{pc.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Kustom manual color */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center gap-3 bg-slate-50/60 p-3 rounded-xl border border-slate-100">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <input
                          id="color-dark"
                          type="color"
                          value={config.darkColor}
                          onChange={(e) => setConfig(prev => ({ ...prev, darkColor: e.target.value }))}
                          className="absolute inset-0 w-full h-full cursor-pointer scale-150 p-0 border-0"
                        />
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="color-dark" className="block text-xs font-semibold text-slate-600 cursor-pointer">Warna Kode / Titik</label>
                        <span className="text-xs font-bold font-mono text-slate-700">{config.darkColor.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50/60 p-3 rounded-xl border border-slate-100">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <input
                          id="color-light"
                          type="color"
                          value={config.lightColor}
                          onChange={(e) => setConfig(prev => ({ ...prev, lightColor: e.target.value }))}
                          className="absolute inset-0 w-full h-full cursor-pointer scale-150 p-0 border-0"
                        />
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="color-light" className="block text-xs font-semibold text-slate-600 cursor-pointer">Warna Latar Belakang</label>
                        <span className="text-xs font-bold font-mono text-slate-700">{config.lightColor.toUpperCase()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* 2. Format & Layout sliders */}
                <div id="section-sliders" className="space-y-4">
                  <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-emerald-600 stroke-[2.3]" />
                    Tata Letak QR
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Quiet Zone - Margin */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
                        <label htmlFor="margin-slider">Ketebalan Margin</label>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">{config.margin} Modul</span>
                      </div>
                      <input
                        id="margin-slider"
                        type="range"
                        min="0"
                        max="6"
                        step="1"
                        value={config.margin}
                        onChange={(e) => setConfig(prev => ({ ...prev, margin: parseInt(e.target.value) }))}
                        className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      />
                      <p className="text-[11px] text-slate-400">Quiet zone di sekitar QR agar kamera hp terbantu memfokuskan objek.</p>
                    </div>

                    {/* Error Correction Level */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
                        <label htmlFor="error-correction-level">Keandalan Koreksi (ECL)</label>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">Level {config.errorCorrectionLevel}</span>
                      </div>
                      <select
                        id="error-correction-level"
                        value={config.errorCorrectionLevel}
                        onChange={(e) => setConfig(prev => ({ ...prev, errorCorrectionLevel: e.target.value as QRConfig['errorCorrectionLevel'] }))}
                        className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      >
                        <option value="L">Level L (Simpel - Toleransi Kerusakan 7%)</option>
                        <option value="M">Level M (Sedang - Toleransi Kerusakan 15%)</option>
                        <option value="Q">Level Q (Tinggi - Toleransi Kerusakan 25%)</option>
                        <option value="H">Level H (Maksimum - Toleransi Kerusakan 30%)</option>
                      </select>
                      <p className="text-[11px] text-slate-400">Opsi H sangat dianjurkan apabila ingin memakai logo di tengah.</p>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* 3. Central Brand Logo */}
                <div id="section-brand-logo" className="space-y-4">
                  <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-emerald-600 stroke-[2.3]" />
                    Tambahkan Logo Tengah
                  </h3>

                  {/* Preset Logos */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Pilih Logo Cepat</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        id="preset-logo-none"
                        onClick={() => setConfig(prev => ({ ...prev, logoPreset: 'none' }))}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                          config.logoPreset === 'none' 
                            ? 'border-rose-600 bg-rose-50 text-rose-950 ring-1 ring-rose-500/25' 
                            : 'border-slate-100 hover:border-slate-300 bg-slate-50/50 text-slate-600'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        Tanpa Logo
                      </button>

                      {PRESET_LOGOS.map((pl) => {
                        const isSelected = config.logoPreset === pl.id;
                        return (
                          <button
                            key={pl.id}
                            id={`preset-logo-${pl.id}`}
                            onClick={() => setConfig(prev => ({ ...prev, logoPreset: pl.id as QRConfig['logoPreset'] }))}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                              isSelected 
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600/30' 
                                : 'border-slate-100 hover:border-slate-300 bg-slate-50/50 text-slate-600'
                            }`}
                          >
                            <img src={pl.svg} alt={pl.name} className="w-4 h-4 shrink-0" />
                            {pl.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom upload panel with drag & drop */}
                  <div className="space-y-3">
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Atau Unggah Logo Kustom</span>
                    
                    <div
                      id="logo-drag-drop-area"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                        isDragging 
                          ? 'border-emerald-500 bg-emerald-50/60' 
                          : config.logoPreset === 'custom'
                            ? 'border-emerald-500 bg-emerald-50/20'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50/40'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleLogoUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      
                      {config.logoPreset === 'custom' && config.customLogoSrc ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="relative">
                            <img 
                              src={config.customLogoSrc} 
                              alt="Custom logo" 
                              className="w-12 h-12 object-contain bg-white p-1 rounded-lg border border-slate-200" 
                            />
                            <button
                              id="remove-custom-logo"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfig(prev => ({ ...prev, logoPreset: 'none', customLogoSrc: null }));
                                triggerToast('Logo kustom dibersihkan.');
                              }}
                              className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white p-0.5 rounded-full hover:bg-rose-600 transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-xs font-bold text-slate-700">Logo kustom aktif</span>
                          <span className="text-[10px] text-slate-400">Klik untuk mengganti gambar</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1.5">
                          <Upload className="w-6 h-6 text-slate-400 group-hover:text-slate-600" />
                          <p className="text-xs font-bold text-slate-700">Klik atau Tarik file logo Anda disini</p>
                          <p className="text-[10px] text-slate-400">Mendukung file PNG, JPG, JPEG, SVG berukuran kecil</p>
                        </div>
                      )}
                    </div>

                    {/* Logo slider settings (Only show if logo selected) */}
                    {config.logoPreset !== 'none' && (
                      <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 space-y-2 mt-2 animate-fade-in">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                          <label htmlFor="logo-size-slider">Ukuran Proporsional Logo</label>
                          <span className="text-emerald-700 font-bold">{config.logoSizePercent}% dari Lebar QR</span>
                        </div>
                        <input
                          id="logo-size-slider"
                          type="range"
                          min="10"
                          max="30"
                          step="1"
                          value={config.logoSizePercent}
                          onChange={(e) => setConfig(prev => ({ ...prev, logoSizePercent: parseInt(e.target.value) }))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                        />
                        {config.logoSizePercent > 24 && (
                          <p className="text-[10px] text-amber-600 font-medium flex items-center gap-1">
                            <Info className="w-3 h-3 flex-shrink-0" />
                            Logo yang terlalu besar dapat menghalangi pemindaian modul QR jika ECL rendah.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}
          </section>

          {/* RIGHT SIDE: PREVIEW & LOCAL SAVES (STIKY ON DESKTOP) */}
          <section id="preview-panel" className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            
            {/* PREVIEW CONTAINER */}
            <div id="preview-card" className="bg-white rounded-2xl border border-slate-100 shadow-md p-6 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  Pratinjau QR Code
                </span>
                {saved && (
                  <span id="saved-badge" className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold animate-pulse">
                    Tersimpan
                  </span>
                )}
              </div>

              {/* QR frame backdrop */}
              <div 
                id="qr-canvas-frame"
                className="relative rounded-2xl p-5 border border-slate-100 shadow-inner flex items-center justify-center bg-slate-50 transition-all duration-300"
                style={{ width: '100%', maxWidth: '280px', aspectRatio: '1/1' }}
              >
                {!encodedText ? (
                  <div className="text-center p-4">
                    <QrCode className="w-12 h-12 text-slate-300 mx-auto animate-pulse mb-2" />
                    <p className="text-xs text-slate-400 font-medium">Isi kolom informasi untuk menghasilkan kode QR</p>
                  </div>
                ) : (
                  <canvas 
                    ref={canvasRef} 
                    id="qr-canvas"
                    className="w-full h-full block object-contain rounded-lg shadow-sm"
                  />
                )}
              </div>

              {/* Details of code beneath it */}
              {encodedText && (
                <div className="w-full text-center mt-3 mb-6">
                  <span className="text-[11px] font-bold text-slate-400 font-mono inline-block break-all max-w-full px-2">
                    {encodedText.length > 50 ? `${encodedText.substring(0, 50)}...` : encodedText}
                  </span>
                  <div className="flex items-center justify-center gap-1.5 mt-1.5">
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold uppercase">
                      Tipo: {config.type}
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">
                      ECL: {config.errorCorrectionLevel}
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">
                      Margin: {config.margin}
                    </span>
                  </div>
                </div>
              )}

              {/* ACTION TOOLBARS */}
              <div className="w-full space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    id="action-btn-copy"
                    onClick={handleCopy}
                    disabled={!encodedText}
                    className="w-full py-2.5 px-3 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Disalin !' : 'Salin Gbr'}
                  </button>

                  <button
                    id="action-btn-save-riwayat"
                    onClick={handleSaveToHistory}
                    disabled={!encodedText}
                    className="w-full py-2.5 px-3 bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-400 disabled:bg-slate-50 disabled:border-slate-100 disabled:text-slate-300 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-emerald-600" />
                    Simpan QR
                  </button>
                </div>

                {/* Block direct downloaders */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 text-center">Unduh File Gambar</span>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      id="download-png-btn"
                      onClick={downloadPNG}
                      disabled={!encodedText}
                      className="px-2 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80 hover:text-emerald-950 disabled:bg-slate-50 disabled:text-slate-300 border border-emerald-100 disabled:border-slate-100 rounded-lg text-xs font-bold transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PNG
                    </button>

                    <button
                      id="download-jpeg-btn"
                      onClick={downloadJPEG}
                      disabled={!encodedText}
                      className="px-2 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100/80 hover:text-blue-950 disabled:bg-slate-50 disabled:text-slate-300 border border-blue-100 disabled:border-slate-100 rounded-lg text-xs font-bold transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      JPEG
                    </button>

                    <button
                      id="download-svg-btn"
                      onClick={downloadSVG}
                      disabled={!encodedText}
                      className="px-2 py-2 bg-violet-50 text-violet-700 hover:bg-violet-100/80 hover:text-violet-950 disabled:bg-slate-50 disabled:text-slate-300 border border-violet-100 disabled:border-slate-100 rounded-lg text-xs font-bold transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                        title="Vector berkualitas murni"
                    >
                      <Download className="w-3.5 h-3.5" />
                      SVG
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* RIWAYAT GENERATOR / COMPACT LIST */}
            <div id="history-card" className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <History className="w-4 h-4 text-emerald-600" />
                  Riwayat Pembuatan ({history.length})
                </span>
                {history.length > 0 && (
                  <button
                    id="clear-all-history-btn"
                    onClick={handleClearAllHistory}
                    className="text-[11px] text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 transition-colors border border-rose-50 hover:bg-rose-50 px-2 py-1 rounded"
                    title="Kosongkan seluruh riwayat"
                  >
                    <Trash2 className="w-3 h-3" />
                    Hapus Semua
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">Belum ada riwayat tersimpan</p>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mx-auto">Klik tombol 'Simpan QR' atau unduh gambar untuk mencatatkan disini.</p>
                </div>
              ) : (
                <div id="history-items-container" className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {history.map((h) => {
                    const iconMap: { [key: string]: any } = {
                      url: LinkIcon,
                      text: AlignLeft,
                      wifi: Wifi,
                      whatsapp: MessageSquareCode,
                      email: Mail,
                      contact: UserRound,
                      phone: Phone,
                      sms: MessageSquare
                    };
                    const IconComponent = iconMap[h.type] || QrCode;

                    return (
                      <div
                        id={`history-item-${h.id}`}
                        key={h.id}
                        onClick={() => handleLoadHistory(h)}
                        className="group flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:border-emerald-200 bg-slate-50/40 hover:bg-emerald-50/10 cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 bg-white rounded-lg border border-slate-100 text-slate-500 group-hover:text-emerald-600 group-hover:border-emerald-100 shrink-0 shadow-sm">
                            <IconComponent className="w-4 h-4 stroke-[2.3]" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-950">{h.title}</h4>
                            <p className="text-[10px] text-slate-400 truncate max-w-[180px] font-medium">{h.subtitle}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 opacity-80 group-hover:opacity-100">
                          <span className="text-[9px] text-slate-400 font-semibold">
                            {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            id={`delete-history-btn-${h.id}`}
                            onClick={(e) => handleDeleteHistoryItem(h.id, e)}
                            className="p-1 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            aria-label={`Hapus riwayat ${h.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* INSTRUCTION TIPS FOOTER */}
            <div id="tips-info" className="p-4 bg-emerald-50/30 rounded-xl border border-emerald-100/50 text-slate-600">
              <h4 className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wide">
                <Info className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                Tips Pemindaian Optimal
              </h4>
              <ul className="list-disc list-inside text-[11px] text-slate-500 space-y-1 mt-1.5 leading-relaxed font-medium">
                <li>Gunakan <b>Warna Kontras Tinggi</b> (warna titik gelap, warna latar belakang terang).</li>
                <li>Gunakan koreksi level <b>Q atau H</b> jika menggunakan logo sentral.</li>
                <li>Verifikasi pemindaian layar pratinjau sebelum melakukan pencetakan fisik massal.</li>
              </ul>
            </div>

          </section>

        </div>
      </main>
      
      {/* Footer */}
      <footer className="mt-20 py-8 text-center text-xs text-slate-400 border-t border-slate-100 bg-white">
        <p>&copy; 2026 QR Code Generator. Dibuat dengan presisi tinggi dan desain minimalis.</p>
      </footer>
    </div>
  );
}
