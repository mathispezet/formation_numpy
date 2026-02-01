import React, { useRef, useEffect } from 'react';

export default function CanvasOutput() {
    const canvasRef = useRef(null);

    // This will be used to render the result from Pyodide
    useEffect(() => {
        // Placeholder or init logic
    }, []);

    return (
        <div className="w-full h-full border border-gray-700 rounded-lg overflow-hidden flex flex-col bg-black">
            <div className="bg-gray-800 px-4 py-2 text-xs text-gray-400 border-b border-gray-700 font-mono">
                OUTPUT PREVIEW
            </div>
            <div className="flex-1 flex items-center justify-center p-4">
                {/* We will attach the output image here */}
                <canvas
                    id="output-canvas"
                    ref={canvasRef}
                    className="max-u-full max-h-full border border-gray-800 bg-[url('https://transparent-textures.patterns.velv.net/uploads/pixel-heart.png')]" // simple checkerboard pattern via CSS usually better
                    width={400}
                    height={400}
                />
            </div>
        </div>
    );
}
