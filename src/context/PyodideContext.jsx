import { createContext, useContext, useEffect, useState } from 'react';
import { loadPyodide } from 'pyodide';

const PyodideContext = createContext(null);

export function PyodideProvider({ children }) {
    const [pyodide, setPyodide] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function initPyodide() {
            try {
                console.log('Loading Pyodide...');
                const pyodideInstance = await loadPyodide({
                    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/"
                });

                console.log('Loading NumPy and OpenCV...');
                await pyodideInstance.loadPackage(['numpy', 'opencv-python']);

                console.log('Pyodide ready!');
                setPyodide(pyodideInstance);
                setIsLoading(false);
            } catch (err) {
                console.error('Failed to load Pyodide:', err);
                setError(err.message);
                setIsLoading(false);
            }
        }

        initPyodide();
    }, []);

    return (
        <PyodideContext.Provider value={{ pyodide, isLoading, error }}>
            {children}
        </PyodideContext.Provider>
    );
}

export function usePyodide() {
    return useContext(PyodideContext);
}
