import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  MousePointer, 
  Leaf, 
  Trees, 
  Eraser, 
  Upload, 
  Download, 
  Info,
  Map as MapIcon,
  Trash
} from 'lucide-react';

// --- Constants ---
const GRID_SIZE = 100;
const allCells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
  row: Math.floor(i / GRID_SIZE),
  col: i % GRID_SIZE
}));

// --- Optimized Cell Component ---
// We use React.memo so we only re-render the single cell that was clicked or modified,
// completely bypassing the other 9,999 cells for maximum performance.
const Cell = React.memo(({ row, col, type, isFlashing, onClick }) => {
  return (
    <div
      className="border-b border-r border-slate-200 bg-slate-50 flex items-center justify-center relative hover:bg-blue-50 transition-colors"
      onClick={() => onClick(row, col)}
    >
      {/* Future implementation visualization: 
        w-[150%] h-[150%] scales the shapes to 1.5 spaces wide/diameter.
        Absolute positioning prevents grid disruption.
      */}
      {type === 'bush' && (
        <div 
          className="absolute w-[150%] h-[150%] bg-emerald-600 rounded-full border-2 border-emerald-800 z-10 shadow-sm" 
          style={{ pointerEvents: 'none' }}
        />
      )}
      {type === 'reed' && (
        <div 
          className={`absolute w-[150%] h-[150%] border-2 z-10 shadow-sm transition-colors duration-300 ${
            isFlashing ? 'bg-white border-slate-300' : 'bg-amber-600 border-amber-800'
          }`} 
          style={{ pointerEvents: 'none' }}
        />
      )}
    </div>
  );
});

// --- Main Application ---
export default function App() {
  const [isMounted, setIsMounted] = useState(false);
  const [entities, setEntities] = useState({});
  const [flashing, setFlashing] = useState(new Set());
  const [selectedTool, setSelectedTool] = useState('interact'); // 'interact', 'reed', 'bush', 'erase'
  const fileInputRef = useRef(null);

  // Refs needed inside stable callbacks to avoid massive re-renders
  const selectedToolRef = useRef(selectedTool);
  const entitiesRef = useRef(entities);

  // Sync refs to state
  useEffect(() => { selectedToolRef.current = selectedTool; }, [selectedTool]);
  useEffect(() => { entitiesRef.current = entities; }, [entities]);

  // Initial load delay just to let the heavy 100x100 DOM attach without completely freezing the first paint
  useEffect(() => {
    const t = setTimeout(() => setIsMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Flash a specific reed cell for 1 second
  const triggerFlash = useCallback((key) => {
    setFlashing(prev => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });

    setTimeout(() => {
      setFlashing(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }, 1000);
  }, []);

  // Stable click handler passed to all cells
  const handleCellClick = useCallback((row, col) => {
    const tool = selectedToolRef.current;
    const key = `${row},${col}`;
    const currentType = entitiesRef.current[key];

    if (tool === 'interact') {
      if (currentType === 'reed') {
        triggerFlash(key);
      }
    } else if (tool === 'erase') {
      if (currentType) {
        setEntities(prev => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    } else {
      // PLACING REED OR BUSH
      
      // 1. Edge Constraint
      if (row === 0 || row === GRID_SIZE - 1 || col === 0 || col === GRID_SIZE - 1) {
        setErrorMessage("Cannot place shapes on the grid edge.");
        return;
      }

      // 2. Adjacency Check
      // Check 8 neighbors (up, down, left, right, and diagonals)
      const neighbors = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
      ];

      const hasAdjacent = neighbors.some(([dr, dc]) => {
        const nr = row + dr;
        const nc = col + dc;
        return entitiesRef.current[`${nr},${nc}`];
      });

      if (hasAdjacent) {
        setErrorMessage("Shapes cannot be adjacent to one another.");
        return;
      }

      // 3. Overlap Check (Directly on cell)
      if (currentType) return;

      setEntities(prev => ({
        ...prev,
        [key]: tool
      }));
    }
  }, [triggerFlash]);

  const handleDelete = () => {
    setEntities({});
  }

  // Handle uploading JSON map format
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(evt.target.result);
        const newEntities = {};
        
        if (data.bushes && Array.isArray(data.bushes)) {
          data.bushes.forEach(b => newEntities[`${b.row},${b.col}`] = 'bush');
        }
        if (data.reeds && Array.isArray(data.reeds)) {
          data.reeds.forEach(r => newEntities[`${r.row},${r.col}`] = 'reed');
        }
        
        setEntities(newEntities);
      } catch (err) {
        console.error("Invalid JSON map file", err);
        alert("Failed to parse the uploaded JSON file.");
      }
    };
    reader.readAsText(file);
    
    // Reset input so the same file can be selected again
    e.target.value = null;
  };

  // Handle downloading current entities to JSON map format
  const handleDownload = () => {
    const data = { bushes: [], reeds: [] };
    
    Object.entries(entities).forEach(([key, type]) => {
      const [row, col] = key.split(',').map(Number);
      if (type === 'bush') data.bushes.push({ row, col });
      if (type === 'reed') data.reeds.push({ row, col });
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'map-layout.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const ToolButton = ({ icon, id }) => {
    const active = selectedTool === id;
    return (
      <button
        onClick={() => setSelectedTool(id)}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
          active 
            ? 'bg-blue-600 text-white shadow-md' 
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`}
      >
        {icon}
      </button>
    );
  };

  return (
    <div className="flex w-full h- bg-slate-100 overflow-hidden font-sans text-slate-800">
      
      {/* LEFT TOOLBAR */}
      <div className="w-20 bg-slate-900 text-white flex flex-col shrink-0 shadow-2xl z-20">
        
        <div className="flex-1 p-4 flex flex-col gap-6 overflow-y-auto">
          {/* Tools Section */}
          <div className="flex flex-col gap-2">
            <ToolButton id="interact" icon={<MousePointer size={18} />} />
            <ToolButton id="reed" icon={<Leaf size={18} />} />
            <ToolButton id="bush" icon={<Trees size={18} />} />
            <ToolButton id="erase" icon={<Eraser size={18} />} />
          </div>

          {/* Actions Section */}
          <div className="flex flex-col gap-3 mt-auto">
            <div className="border-t border-slate-800 pt-6">
              
              <button
                onClick={handleDelete}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-red-700 hover:bg-red-600 transition-colors rounded-lg border border-slate-700 mb-3"
              >
                <Trash size={18} />
              </button>

              <input 
                type="file" 
                accept=".json" 
                ref={fileInputRef} 
                onChange={handleUpload} 
                className="hidden" 
              />
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700 mb-3"
              >
                <Upload size={18} />
              </button>
              
              <button 
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-md transition-colors"
              >
                <Download size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER GRID AREA */}
      <div className="flex-1 overflow-auto relative bg-slate-300 select-none">
        {!isMounted ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-slate-500 font-medium flex items-center gap-2">
              <div className="w-5 h-5 rounded-full border-2 border-slate-400 border-t-transparent animate-spin" />
              Initializing 10,000 cell grid...
            </div>
          </div>
        ) : (
          <div className="w-max h-max mx-auto my-auto min-h-full flex items-center justify-center">
            <div 
              className="bg-white shadow-2xl border-t border-l border-slate-300"
              style={{
                display: 'grid',
                // Explicit 100x100 grid mapping to 24px fixed size cells.
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
                
                // This ensures the grid is always a square that fits the space
                width: '90vmin',
                height: '90vmin',
                maxWidth: '100%', // Adjust 150px based on your header height
                maxHeight: '100%'
              }}
            >
              {allCells.map(({ row, col }) => {
                const key = `${row},${col}`;
                return (
                  <Cell
                    key={key}
                    row={row}
                    col={col}
                    type={entities[key]}
                    isFlashing={flashing.has(key)}
                    onClick={handleCellClick}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}