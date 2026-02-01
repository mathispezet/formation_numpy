import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';

export default function CodeEditor({ code, onChange, disabled }) {
    const handlePaste = (e) => {
        e.preventDefault();
        // Optional: Toast notification here
        console.log("No pasting allowed! Type it out.");
    };

    return (
        <div className="w-full h-full border border-gray-700 rounded-lg overflow-hidden flex flex-col bg-[#282c34]">
            <div className="bg-gray-800 px-4 py-2 text-xs text-gray-400 border-b border-gray-700 font-mono">
                PYTHON SCRIPT
            </div>
            <div className="flex-1 overflow-auto bg-[#282c34]" onPaste={handlePaste}>
                <CodeMirror
                    value={code}
                    height="100%"
                    theme="dark"
                    extensions={[python()]}
                    onChange={onChange}
                    editable={!disabled}
                    basicSetup={{
                        autocompletion: false, // Core requirement: No IntelliSense
                        highlightActiveLine: true,
                        lineNumbers: true,
                        foldGutter: false,
                    }}
                    className="text-base"
                />
            </div>
        </div>
    );
}
