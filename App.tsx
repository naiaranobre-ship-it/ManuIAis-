
import React, { useState, useCallback } from 'react';
import { generateManual, speakManual } from './services/geminiService';
import { ImaginaryManual, AppState } from './types';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [manual, setManual] = useState<ImaginaryManual | null>(null);
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        processImage(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string) => {
    setState(AppState.ANALYZING);
    try {
      const result = await generateManual(base64);
      setManual(result);
      setState(AppState.DISPLAYING);
    } catch (error) {
      console.error(error);
      setState(AppState.ERROR);
    }
  };

  const handleSpeak = async () => {
    if (!manual || isSpeaking) return;
    setIsSpeaking(true);
    try {
      await speakManual(manual);
    } catch (error) {
      console.error("Speech error", error);
    } finally {
      setTimeout(() => setIsSpeaking(false), 2000); // Rough debounce
    }
  };

  const reset = () => {
    setImage(null);
    setManual(null);
    setState(AppState.IDLE);
  };

  return (
    <div className="min-h-screen blueprint-bg flex flex-col items-center justify-center p-4 md:p-8">
      <header className="mb-12 text-center max-w-2xl">
        <h1 className="text-5xl md:text-6xl font-bold text-slate-800 mb-4 tracking-tighter">
          ManuIAis <span className="text-blue-600 italic">Imaginários</span>
        </h1>
        <p className="text-lg text-slate-600 font-light">
          Tire uma foto de algo comum e receba instruções para o extraordinário.
        </p>
      </header>

      <main className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col md:flex-row min-h-[500px]">
        {/* Sidebar / Image Area */}
        <div className="w-full md:w-1/3 bg-slate-50 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200">
          {image ? (
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-inner group">
              <img src={image} alt="Upload" className="w-full h-full object-cover" />
              {state === AppState.DISPLAYING && (
                <button 
                  onClick={reset}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold"
                >
                  Trocar Imagem
                </button>
              )}
            </div>
          ) : (
            <label className="w-full aspect-square flex flex-col items-center justify-center border-4 border-dashed border-slate-300 rounded-3xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all text-slate-400 group">
              <svg className="w-16 h-16 mb-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium">Capture ou envie uma imagem</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </label>
          )}
        </div>

        {/* Content Area */}
        <div className="w-full md:w-2/3 p-8 md:p-12 relative overflow-y-auto max-h-[70vh] md:max-h-none">
          {state === AppState.IDLE && (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
              <p className="text-xl">Aguardando elemento para normatização...</p>
            </div>
          )}

          {state === AppState.ANALYZING && (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
              <p className="text-blue-600 font-medium animate-pulse">Consultando o Conselho do Absurdo...</p>
            </div>
          )}

          {state === AppState.ERROR && (
            <div className="h-full flex flex-col items-center justify-center text-red-500">
              <p className="text-lg font-bold">Erro na decodificação do elemento.</p>
              <button onClick={reset} className="mt-4 px-6 py-2 bg-red-100 rounded-full hover:bg-red-200 transition-colors">Tentar novamente</button>
            </div>
          )}

          {state === AppState.DISPLAYING && manual && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex justify-between items-start mb-6 border-b-2 border-slate-900 pb-2">
                <h2 className="text-3xl font-bold text-slate-900 uppercase tracking-widest manual-font">
                  {manual.title}
                </h2>
                <button 
                  onClick={handleSpeak}
                  disabled={isSpeaking}
                  className={`p-2 rounded-full transition-all ${isSpeaking ? 'bg-blue-100 text-blue-600 scale-110' : 'bg-slate-100 text-slate-600 hover:bg-blue-100 hover:text-blue-600'}`}
                  title="Ouvir Manual"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </button>
              </div>

              <section className="mb-8">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Finalidade</h3>
                <p className="text-xl text-slate-700 leading-relaxed font-light">{manual.purpose}</p>
              </section>

              <section className="mb-8">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Como Usar</h3>
                <ol className="space-y-4">
                  {manual.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-4">
                      <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-slate-900 text-white rounded-full text-sm font-bold">
                        {i + 1}
                      </span>
                      <p className="text-slate-700 pt-1 leading-snug">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="mb-8 p-4 bg-amber-50 rounded-xl border-l-4 border-amber-400">
                <h3 className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-2">Avisos e Cuidados</h3>
                <ul className="list-disc list-inside space-y-1 text-amber-800 text-sm italic">
                  {manual.warnings.map((warning, i) => (
                    <li key={i}>{warning}</li>
                  ))}
                </ul>
              </section>

              <footer className="mt-12 pt-8 border-t border-slate-100 text-center">
                <p className="text-slate-500 italic manual-font text-lg">
                  "{manual.note}"
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                  <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                  <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                </div>
              </footer>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-12 text-slate-400 text-xs text-center">
        &copy; {new Date().getFullYear()} Departamento de Metafísica Aplicada. <br/>
        Garantia vitalícia contra a realidade óbvia.
      </footer>
    </div>
  );
};

export default App;
