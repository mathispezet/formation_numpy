import { useState, useEffect } from 'react'
import { usePyodide } from './context/PyodideContext'
import CodeEditor from './components/CodeEditor'
import CanvasOutput from './components/CanvasOutput'

function App() {
  const { pyodide, isLoading, error } = usePyodide();
  const [code, setCode] = useState(`# Initial Setup (Hidden in real app)
import numpy as np
import cv2

# Exercise: Create a 200x200 image with a blue square
# The result must be stored in the 'result' variable.

# 1. Create black image (Height, Width, Channels)
img = np.zeros((200, 200, 3), dtype=np.uint8)

# 2. Draw a blue square (Top-Left 50,50 to Bottom-Right 150,150)
# Remember: OpenCV uses BGR (Blue, Green, Red)
img[50:150, 50:150] = [255, 0, 0] 

result = img`);

  const [consoleOutput, setConsoleOutput] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  // Helper to convert NumPy array to Canvas
  const renderResult = (pyodide_module, np_array) => {
    try {
      const canvas = document.getElementById('output-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      // Log shape
      console.log("Shape:", np_array.shape);
      const [height, width, channels] = np_array.shape.toJs(); // Convert Proxy to JS array

      // Prepare buffer
      // If BGR, convert to RGB for display (Canvas is RGBA/RGB)
      // We can use cv2.cvtColor in python before, or handle here.
      // Let's assume BGR output from user (OpenCV standard).

      // Better: execute conversion in Python efficiently
      pyodide_module.globals.set('_temp_img', np_array);
      pyodide_module.runPython(`
import cv2
import numpy as np
_temp_rgba = cv2.cvtColor(_temp_img, cv2.COLOR_BGR2RGBA)
_temp_flat = _temp_rgba.flatten()
        `);

      const flat_proxy = pyodide_module.globals.get('_temp_flat');
      const data = flat_proxy.toJs(); // Uint8Array
      flat_proxy.destroy();
      pyodide_module.globals.delete('_temp_img');
      pyodide_module.globals.delete('_temp_flat');
      pyodide_module.globals.delete('_temp_rgba');

      // Draw to canvas
      const imageData = new ImageData(new Uint8ClampedArray(data), width, height);
      canvas.width = width;
      canvas.height = height;
      ctx.putImageData(imageData, 0, 0);

    } catch (e) {
      console.error("Rendering error:", e);
      setConsoleOutput(prev => [...prev, "Rendering Error: " + e.message]);
    }
  };

  const runCode = async () => {
    if (!pyodide) return;
    setIsRunning(true);
    setConsoleOutput([]);

    try {
      // Capture stdout
      pyodide.setStdout({ batched: (msg) => setConsoleOutput(prev => [...prev, msg]) });

      await pyodide.runPythonAsync(code);
      const result = pyodide.globals.get('result');

      if (result) {
        setConsoleOutput(prev => [...prev, `Wrapper: 'result' found. Shape: ${result.shape}`]);
        renderResult(pyodide, result);
      } else {
        setConsoleOutput(prev => [...prev, "Warning: No 'result' variable found."]);
      }
    } catch (err) {
      console.error(err);
      setConsoleOutput(prev => [...prev, "Error: " + err.message]);
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <div className="animate-pulse">Loading Pyodide & OpenCV... (This may take a moment)</div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-red-500">
      Error loading Pyodide: {error}
    </div>
  );

  return (
    <div className="h-screen w-screen bg-gray-900 text-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-gray-800 flex items-center justify-between px-6 bg-gray-900/50 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">CV</div>
          <h1 className="font-bold text-lg tracking-tight">CV-Gym <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-400 font-normal">MVP</span></h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">Exercise: 01_Slicing_Basics</span>
          <button
            onClick={runCode}
            disabled={isRunning}
            className={`px-4 py-1.5 rounded font-medium text-sm transition-all ${isRunning
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.4)]'
              }`}
          >
            {isRunning ? 'Running...' : '▶ Run Code'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex min-h-0">
        {/* Left: Editor */}
        <div className="w-1/2 p-4 flex flex-col gap-4">
          <CodeEditor code={code} onChange={setCode} disabled={isRunning} />

          {/* Console Output */}
          <div className="h-32 bg-black border border-gray-800 rounded p-2 overflow-auto font-mono text-xs text-gray-300">
            <div className="text-gray-500 mb-1">CONSOLE:</div>
            {consoleOutput.map((line, i) => (
              <div key={i} className="border-b border-gray-900/50 pb-0.5 mb-0.5">{line}</div>
            ))}
          </div>
        </div>

        {/* Right: Visualization */}
        <div className="w-1/2 p-4 bg-gray-900/50 flex flex-col gap-4">
          <CanvasOutput />

          <div className="flex-1 border border-gray-800 rounded bg-gray-900 p-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Instructions</h3>
            <ul className="list-disc list-inside text-sm text-gray-300 space-y-2">
              <li>Create a 200x200 pixel black image.</li>
              <li>Draw a blue square using slicing.</li>
              <li>Target area: x=50 to 150, y=50 to 150.</li>
              <li>Assign your final image to the variable <code className="bg-gray-800 px-1 rounded">result</code>.</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
