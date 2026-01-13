
import React, { useState, useRef, useCallback } from 'react';
import { ScriptData, ScriptElementType } from './types';
import { parseCeltxFile } from './services/celtxParser';
import Sidebar from './components/Sidebar';
import ScriptElement from './components/ScriptElement';
import EmptyState from './components/EmptyState';
import { Printer, X, Download, FileText, Menu, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [scriptData, setScriptData] = useState<ScriptData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSceneId, setActiveSceneId] = useState<string | undefined>();
  const scriptContentRef = useRef<HTMLDivElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset state for new attempt
    setIsLoading(true);
    setError(null);
    setScriptData(null);

    try {
      console.log("Iniciando procesamiento de:", file.name);
      const data = await parseCeltxFile(file);
      
      if (!data.allElements || data.allElements.length === 0) {
        throw new Error("El archivo parece estar vacío o no contiene un formato de guion reconocido.");
      }
      
      setScriptData(data);
      if (data.scenes.length > 0) {
        setActiveSceneId(data.scenes[0].id);
      }
    } catch (err: any) {
      console.error("Error cargando archivo:", err);
      setError(err.message || 'Error desconocido al abrir el archivo .celtx');
    } finally {
      setIsLoading(false);
      // Clear the input so the same file can be selected again
      event.target.value = '';
    }
  };

  const handleExport = () => {
    if (!scriptData) return;
    
    let textContent = `${scriptData.title.toUpperCase()}\n`;
    textContent += `Escrito por: ${scriptData.author}\n`;
    textContent += `========================================\n\n`;

    scriptData.allElements.forEach(item => {
      switch (item.type) {
        case ScriptElementType.SCENE_HEADING:
          textContent += `\n${item.text.toUpperCase()}\n\n`;
          break;
        case ScriptElementType.CHARACTER:
          textContent += `\n          ${item.text.toUpperCase()}\n`;
          break;
        case ScriptElementType.DIALOGUE:
          textContent += `     ${item.text}\n`;
          break;
        case ScriptElementType.PARENTHETICAL:
          textContent += `        (${item.text})\n`;
          break;
        case ScriptElementType.TRANSITION:
          textContent += `\n                    ${item.text.toUpperCase()}\n`;
          break;
        case ScriptElementType.ACTION:
          textContent += `${item.text}\n\n`;
          break;
        case ScriptElementType.SHOT:
          textContent += `${item.text.toUpperCase()}\n\n`;
          break;
        default:
          textContent += `${item.text}\n`;
      }
    });

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${scriptData.title.replace(/\s+/g, '_')}_historia.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSceneClick = (sceneId: string) => {
    setActiveSceneId(sceneId);
    const element = document.getElementById(sceneId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const reset = () => {
    setScriptData(null);
    setActiveSceneId(undefined);
    setError(null);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Extrayendo contenido del archivo .celtx...</p>
        <p className="text-gray-400 text-sm mt-2">Esto puede tardar unos segundos dependiendo del tamaño.</p>
      </div>
    );
  }

  if (!scriptData) {
    return (
      <div className="h-screen w-full">
        {error && (
          <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-white border-l-4 border-red-500 text-gray-800 px-6 py-4 rounded shadow-2xl flex items-center gap-4 min-w-[320px]">
            <AlertCircle className="text-red-500 shrink-0" size={24} />
            <div className="flex-1">
              <p className="font-bold text-red-700">Error de Apertura</p>
              <p className="text-sm">{error}</p>
            </div>
            <button 
              onClick={() => setError(null)}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <X size={20} />
            </button>
          </div>
        )}
        <EmptyState onFileChange={handleFileChange} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      {/* Header */}
      <header className="h-16 bg-white border-b flex items-center justify-between px-6 z-10 no-print shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
            title="Alternar panel de escenas"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <FileText className="text-indigo-600" size={24} />
            <div className="flex flex-col">
              <h1 className="font-bold text-gray-800 text-sm md:text-base truncate max-w-[200px] md:max-w-md leading-none">
                {scriptData.title}
              </h1>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">{scriptData.author}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
            title="Exportar guion a texto plano"
          >
            <Download size={18} />
            <span className="hidden sm:inline">Exportar</span>
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Printer size={18} />
            <span className="hidden sm:inline">Imprimir</span>
          </button>
          <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block"></div>
          <button 
            onClick={reset}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <X size={18} />
            <span className="hidden sm:inline">Cerrar</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {isSidebarOpen && (
          <Sidebar 
            scenes={scriptData.scenes} 
            onSceneClick={handleSceneClick} 
            activeSceneId={activeSceneId}
          />
        )}

        {/* Script Content */}
        <main className="flex-1 overflow-y-auto bg-gray-300 flex justify-center p-0 md:p-8 no-scrollbar scroll-smooth">
          <div 
            ref={scriptContentRef}
            className="screenplay-page bg-white w-full max-w-[850px] min-h-screen shadow-2xl p-8 md:p-24 flex flex-col relative"
          >
            {/* Title Page */}
            <div className="mb-32 mt-16 flex flex-col items-center justify-center text-center">
              <h1 className="screenplay-font text-4xl font-bold uppercase mb-6 tracking-widest">{scriptData.title}</h1>
              <div className="w-16 h-px bg-gray-300 mb-8"></div>
              <p className="screenplay-font text-sm text-gray-500 mb-2 italic">Escrito por</p>
              <p className="screenplay-font text-xl uppercase tracking-wider">{scriptData.author}</p>
            </div>

            {/* Script body */}
            <div className="pb-32">
              {scriptData.scenes.map((scene) => (
                <div key={scene.id} id={scene.id} className="mb-2">
                  {scene.items.map((item) => (
                    <ScriptElement key={item.id} item={item} />
                  ))}
                </div>
              ))}
              
              {/* End of Script Marker */}
              <div className="mt-24 text-center screenplay-font uppercase font-bold tracking-[0.5em] text-gray-300 text-sm">
                FIN DEL GUION
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
