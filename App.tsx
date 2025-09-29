import React, { useState, useCallback } from 'react';
import type { LatLng } from './types';
import { generateKMLString } from './services/kmlGenerator';
import MapComponent from './components/MapComponent';

const App: React.FC = () => {
  const [placemarkName, setPlacemarkName] = useState<string>('Minha Área');
  const [polygonCoordinates, setPolygonCoordinates] = useState<LatLng[] | null>(null);
  const [mapKey, setMapKey] = useState<number>(Date.now()); // Used to force-remount map

  const handlePolygonCreated = useCallback((coords: LatLng[]) => {
    setPolygonCoordinates(coords);
  }, []);

  const handlePolygonDeleted = useCallback(() => {
    setPolygonCoordinates(null);
  }, []);
  
  const handleClear = () => {
      setPolygonCoordinates(null);
      setMapKey(Date.now()); // Change key to force remount, clearing drawn layers
  };

  const handleExport = () => {
    if (!polygonCoordinates || polygonCoordinates.length === 0) {
      alert('Por favor, desenhe uma área no mapa primeiro.');
      return;
    }
    if (!placemarkName.trim()) {
        alert('Por favor, insira um nome para a área.');
        return;
    }

    const kmlString = generateKMLString(placemarkName, polygonCoordinates);
    const blob = new Blob([kmlString], { type: 'application/vnd.google-earth.kml+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${placemarkName.replace(/[^a-zA-Z0-9]/g, '_')}.kml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100 font-sans">
      <header className="bg-white shadow-md z-20 p-4 flex-shrink-0">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Gerador de KML a Partir de Mapa
          </h1>
        </div>
      </header>
      
      <div className="flex-grow flex relative">
        <div className="absolute top-4 left-4 z-10 bg-white/90 p-4 rounded-lg shadow-xl w-full max-w-sm backdrop-blur-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-3 text-gray-700">Controles</h2>
          <p className="text-sm text-gray-600 mb-4">
            Use a ferramenta de polígono (<span className="font-mono bg-gray-200 p-1 rounded text-blue-600 font-bold">⬟</span>) no mapa para desenhar. Clique para adicionar pontos e no primeiro ponto para finalizar.
          </p>
          <div className="space-y-4">
            <div>
              <label htmlFor="placemarkName" className="block text-sm font-medium text-gray-700 mb-1">
                Nome da Área
              </label>
              <input
                type="text"
                id="placemarkName"
                value={placemarkName}
                onChange={(e) => setPlacemarkName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="Ex: Fazenda São João"
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={handleExport}
                disabled={!polygonCoordinates}
                className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 3a1 1 0 011 1v5.586l2.293-2.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 9.586V4a1 1 0 011-1z" />
                  <path d="M3 12a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                </svg>
                Exportar KML
              </button>
              <button
                onClick={handleClear}
                className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>
        <div className="w-full h-full z-0">
            <MapComponent 
              key={mapKey}
              onPolygonCreated={handlePolygonCreated} 
              onPolygonDeleted={handlePolygonDeleted} 
            />
        </div>
      </div>
    </div>
  );
};

export default App;
