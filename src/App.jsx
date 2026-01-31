import React, { useState } from 'react';
import { 
  Baby, 
  Stethoscope, 
  Cigarette, 
  Calendar, 
  ChevronRight, 
  RefreshCcw, 
  MessageCircle, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck,
  HeartPulse
} from 'lucide-react';

const App = () => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    breastfeeding: null,
    highBP: null,
    smoker: null,
    plan: null
  });

  // --- LOGIC ENGINE ---
  const calculateResults = () => {
    // Definisi Metode Dasar
    const methods = [
      { id: 'iud', name: 'IUD (Spiral)', type: 'non-hormonal', mkjp: true, label: 'Non-Hormonal' },
      { id: 'implan', name: 'Implan (Susuk)', type: 'progestin', mkjp: true, label: 'Aman Busui' },
      { id: 'mow_mop', name: 'MOW/MOP (Steril)', type: 'permanent', mkjp: true, label: 'Permanen' },
      { id: 'suntik3', name: 'Suntik 3 Bulan', type: 'progestin', mkjp: false, label: 'Aman Busui' },
      { id: 'suntik1', name: 'Suntik 1 Bulan', type: 'kombinasi', mkjp: false, label: 'Hormonal' },
      { id: 'pil_kombinasi', name: 'Pil KB Kombinasi', type: 'kombinasi', mkjp: false, label: 'Hormonal' },
      { id: 'pil_progestin', name: 'Pil Laktasi (Mini Pil)', type: 'progestin', mkjp: false, label: 'Aman Busui' },
      { id: 'kondom', name: 'Kondom', type: 'barrier', mkjp: false, label: 'Non-Hormonal' },
    ];

    let safeMethods = [];
    let unsafeMethods = [];
    let unsafeReason = "";
    let recommendationMessage = "";

    // TAHAP 1: Filter Keamanan (Safety Screening)
    const isRiskGroup = answers.breastfeeding || answers.highBP || answers.smoker;

    // Tentukan alasan medis
    if (answers.breastfeeding) {
      unsafeReason = "Metode hormon kombinasi (estrogen) dapat menekan produksi ASI Bunda.";
    } else if (answers.highBP || answers.smoker) {
      unsafeReason = "Metode hormon kombinasi dapat meningkatkan risiko penyumbatan pembuluh darah dan kenaikan tensi.";
    }

    methods.forEach(method => {
      // Aturan Blokir Estrogen (Kombinasi)
      if (isRiskGroup && method.type === 'kombinasi') {
        unsafeMethods.push(method);
      } else {
        safeMethods.push(method);
      }
    });

    // TAHAP 2: Filter Kecocokan (Suitability) & Messaging
    let priorityList = [];
    
    // Skenario A: Tidak Ingin Anak Lagi
    if (answers.plan === 'stop') {
      recommendationMessage = "Karena Bunda sudah merasa cukup dengan jumlah anak, Metode Kontrasepsi Jangka Panjang (MKJP) adalah pilihan paling efisien, hemat, dan tenang.";
      // Prioritas: IUD, Implan, Steril (yang lolos safety)
      priorityList = safeMethods.filter(m => ['iud', 'implan', 'mow_mop'].includes(m.id));
    }
    // Skenario B: Ingin Menunda (Jarak Anak)
    else if (answers.plan === 'space') {
      recommendationMessage = "Untuk mengatur jarak kehamilan yang aman (2-3 tahun), metode seperti IUD atau Implan sangat disarankan agar Bunda tidak perlu repot mengingat jadwal suntik/minum pil.";
      // Prioritas: IUD, Implan, Suntik 3 Bulan (yang lolos safety)
      priorityList = safeMethods.filter(m => ['iud', 'implan', 'suntik3'].includes(m.id));
    }
    // Skenario C: Ingin Hamil Segera (< 1 Tahun)
    else if (answers.plan === 'soon') {
      recommendationMessage = "Karena rencana hamil dalam waktu dekat, metode non-hormonal atau jangka pendek lebih mudah untuk mengembalikan kesuburan dengan cepat saat dilepas.";
      // Prioritas: Kondom, Pil (Progestin/Kombinasi yg lolos safety)
      priorityList = safeMethods.filter(m => ['kondom', 'pil_kombinasi', 'pil_progestin'].includes(m.id));
    }

    // Jika prioritas kosong (jarang terjadi, tapi untuk safety), tampilkan semua yang safe
    if (priorityList.length === 0) {
      priorityList = safeMethods;
    }

    return { priorityList, unsafeMethods, unsafeReason, recommendationMessage };
  };

  const handleAnswer = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
    nextStep();
  };

  const nextStep = () => setStep(prev => prev + 1);
  const restart = () => {
    setStep(0);
    setAnswers({ breastfeeding: null, highBP: null, smoker: null, plan: null });
  };

  // --- UI COMPONENTS ---

  // Warna sesuai Moodboard
  const colors = {
    primary: '#FFC0CB', // Baby Pink
    action: '#2E8B57',  // Sage Green
    bg: '#FFFFFF',      // Clean White
    alert: '#F87171',   // Soft Red/Coral (Tailwind Red-400 approx)
    textMain: '#334155', // Slate-700
    textSub: '#64748b'   // Slate-500
  };

  const renderContent = () => {
    switch (step) {
      case 0: // Landing Screen
        return (
          <div className="flex flex-col h-full items-center justify-center text-center space-y-8 animate-fadeIn px-4">
            <div className="bg-pink-100 p-6 rounded-full">
              <HeartPulse size={64} className="text-pink-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2 text-slate-800">Smart KB Selector 🌸</h1>
              <p className="text-lg text-slate-600 font-medium">Asisten Cerdas Pemilihan Kontrasepsi Berbasis Roda KLOP</p>
            </div>
            <p className="text-slate-600 max-w-sm">
              "Bingung pilih KB yang cocok? Jawab 4 pertanyaan sederhana ini. Bunda akan mendapatkan rekomendasi medis yang disesuaikan dengan kondisi kesehatan dan rencana masa depan keluarga."
            </p>
            
            <button 
              onClick={nextStep}
              style={{ backgroundColor: colors.action }}
              className="w-full max-w-xs text-white font-bold py-4 px-8 rounded-2xl shadow-lg transform transition hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              Mulai Konsultasi <ChevronRight />
            </button>

            <p className="text-xs text-gray-400 mt-8 max-w-xs mx-auto">
              Catatan: Alat ini adalah penapis awal (screening). Keputusan klinis tetap melalui konseling langsung dengan Bidan.
            </p>
          </div>
        );

      case 1: // Status Menyusui
        return (
          <QuestionCard 
            step={1}
            total={4}
            icon={<Baby size={48} className="text-pink-400" />}
            question="Apakah saat ini Bunda sedang menyusui bayi (usia di bawah 6 bulan)? 🍼"
            options={[
              { label: "Ya, Sedang Menyusui", value: true },
              { label: "Tidak", value: false }
            ]}
            onAnswer={(val) => handleAnswer('breastfeeding', val)}
            colors={colors}
          />
        );

      case 2: // Riwayat Kesehatan
        return (
          <QuestionCard 
            step={2}
            total={4}
            icon={<Stethoscope size={48} className="text-teal-500" />}
            question="Apakah Bunda memiliki riwayat Tekanan Darah Tinggi (>140/90 mmHg)? 🩺"
            options={[
              { label: "Ya, Tensi Tinggi", value: true },
              { label: "Tidak / Normal", value: false }
            ]}
            onAnswer={(val) => handleAnswer('highBP', val)}
            colors={colors}
          />
        );

      case 3: // Gaya Hidup
        return (
          <QuestionCard 
            step={3}
            total={4}
            icon={<Cigarette size={48} className="text-gray-500" />}
            question="Apakah Bunda merokok? 🚬"
            options={[
              { label: "Ya, Merokok", value: true },
              { label: "Tidak", value: false }
            ]}
            onAnswer={(val) => handleAnswer('smoker', val)}
            colors={colors}
          />
        );

      case 4: // Rencana Keluarga
        return (
          <QuestionCard 
            step={4}
            total={4}
            icon={<Calendar size={48} className="text-purple-400" />}
            question="Apa rencana Bunda ke depan terkait kehamilan? 📅"
            options={[
              { label: "Ingin Menunda Kehamilan (Jarak Anak)", value: 'space' },
              { label: "Tidak Ingin Anak Lagi (Cukup)", value: 'stop' },
              { label: "Ingin Hamil Segera (< 1 Tahun)", value: 'soon' }
            ]}
            onAnswer={(val) => handleAnswer('plan', val)}
            colors={colors}
          />
        );

      case 5: // Result Screen
        const result = calculateResults();
        return (
          <div className="space-y-6 pb-20 animate-fadeIn">
            <h2 className="text-2xl font-bold text-center mb-6 text-slate-800">Hasil Rekomendasi</h2>
            
            {/* Kartu 1: Rekomendasi Terbaik */}
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <ShieldCheck size={100} className="text-green-600" />
              </div>
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-green-600" />
                <h3 className="font-bold text-green-800 text-lg">REKOMENDASI TERBAIK</h3>
              </div>
              <p className="text-slate-700 mb-4 font-medium">
                Berdasarkan kondisi Bunda, metode ini paling aman dan efektif:
              </p>
              
              <div className="space-y-3 mb-6">
                {result.priorityList.map((method) => (
                  <div key={method.id} className="bg-white p-3 rounded-xl border border-green-100 shadow-sm flex justify-between items-center">
                    <span className="font-bold text-slate-700">{method.name}</span>
                    <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      {method.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-green-100/50 p-3 rounded-lg border-l-4 border-green-500">
                <p className="text-sm text-green-900 italic">
                  💡 "{result.recommendationMessage}"
                </p>
              </div>
            </div>

            {/* Kartu 2: Sebaiknya Hindari */}
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 shadow-sm relative">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="text-red-500" />
                <h3 className="font-bold text-red-800 text-lg">SEBAIKNYA HINDARI</h3>
              </div>
              <p className="text-slate-700 mb-4">
                Demi keamanan kesehatan, sebaiknya hindari metode berikut:
              </p>
              
              {result.unsafeMethods.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {result.unsafeMethods.map((method) => (
                      <span key={method.id} className="bg-white border border-red-200 text-red-600 px-3 py-1 rounded-full text-sm font-medium line-through decoration-red-400">
                        {method.name}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-red-700">
                    ⚠️ {result.unsafeReason}
                  </p>
                </>
              ) : (
                 <p className="text-sm text-slate-600 bg-white p-3 rounded-lg border border-slate-200">
                   Secara medis, semua metode aman untuk Bunda. Silakan pilih sesuai kenyamanan.
                 </p>
              )}
            </div>

            {/* Footer Actions */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col gap-3 z-50 max-w-md mx-auto">
              <a 
                href="https://wa.me/6281339417244"
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#1dbf57] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <MessageCircle size={20} /> Konsultasi dengan Bidan
              </a>
              <button 
                onClick={restart}
                className="w-full bg-white border-2 border-slate-200 text-slate-600 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
              >
                <RefreshCcw size={18} /> Ulangi Tes
              </button>
            </div>
            {/* Spacer for fixed footer */}
            <div className="h-24"></div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white flex justify-center font-sans">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col">
        {/* Header Dekoratif */}
        <div 
          className="h-2 w-full absolute top-0 z-10"
          style={{ backgroundColor: colors.primary }}
        ></div>
        
        {/* Konten Utama */}
        <main className="flex-1 p-6 flex flex-col relative">
           {renderContent()}
        </main>
      </div>
    </div>
  );
};

// Sub-component untuk Kartu Pertanyaan
const QuestionCard = ({ step, total, icon, question, options, onAnswer, colors }) => {
  return (
    <div className="flex flex-col h-full animate-slideUp">
      {/* Progress Bar Sederhana */}
      <div className="w-full bg-gray-100 h-2 rounded-full mb-8 mt-2">
        <div 
          className="h-2 rounded-full transition-all duration-500 ease-out"
          style={{ 
            width: `${(step / total) * 100}%`,
            backgroundColor: colors.primary 
          }}
        ></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        {/* Ilustrasi */}
        <div className="p-6 bg-slate-50 rounded-full border border-slate-100 shadow-sm">
          {icon}
        </div>

        {/* Pertanyaan */}
        <h2 className="text-xl md:text-2xl font-semibold text-center text-slate-800 leading-relaxed">
          {question}
        </h2>

        {/* Pilihan Jawaban */}
        <div className="w-full space-y-4">
          {options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => onAnswer(opt.value)}
              style={{ borderColor: colors.primary }}
              className="w-full bg-white border-2 hover:bg-pink-50 text-slate-700 font-semibold py-4 px-6 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-1 active:scale-95 text-lg"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="mt-8 text-center text-xs text-slate-400">
        Langkah {step} dari {total}
      </div>
    </div>
  );
};

export default App;
