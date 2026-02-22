import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Editor from '@monaco-editor/react';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Play, Save, Download } from 'lucide-react';
import { useEditorStore } from '@/store/useEditorStore';

export function Builder() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const { code, setCode, isLoading, setIsLoading } = useEditorStore();
  const [previewHtml, setPreviewHtml] = useState('');

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        navigate('/auth');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (code) {
      updatePreview(code);
    }
  }, [code]);

  const updatePreview = (componentCode: string) => {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://cdn.tailwindcss.com"></script>
        <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
        <style>
          body { margin: 0; padding: 0; font-family: sans-serif; }
        </style>
      </head>
      <body>
        <div id="root"></div>
        <script type="text/babel">
          ${componentCode}
          
          const root = ReactDOM.createRoot(document.getElementById('root'));
          root.render(<GeneratedComponent />);
        </script>
      </body>
      </html>
    `;
    setPreviewHtml(html);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ prompt })
      });
      
      const data = await res.json();
      if (res.ok) {
        setCode(data.code);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err: any) {
      alert('Failed to generate: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!code || !auth.currentUser) return;
    try {
      await addDoc(collection(db, 'projects'), {
        userId: auth.currentUser.uid,
        name: prompt.substring(0, 30) + '...',
        code,
        createdAt: serverTimestamp(),
        status: 'Draft'
      });
      alert('Project saved successfully!');
    } catch (err: any) {
      alert('Failed to save: ' + err.message);
    }
  };

  const handleDownload = () => {
    if (!code) return;
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GeneratedComponent.jsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="border-b p-4 flex gap-4 items-center bg-card">
        <Textarea 
          placeholder="Describe the website you want to build..." 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="resize-none h-12 min-h-0 py-3"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleGenerate();
            }
          }}
        />
        <Button onClick={handleGenerate} disabled={isLoading || !prompt.trim()} className="whitespace-nowrap bg-yellow-500 hover:bg-yellow-600 text-black">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
          Generate
        </Button>
        <Button variant="outline" onClick={handleSave} disabled={!code}>
          <Save className="mr-2 h-4 w-4" />
          Save
        </Button>
        <Button variant="outline" onClick={handleDownload} disabled={!code}>
          <Download className="mr-2 h-4 w-4" />
          Download
        </Button>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r flex flex-col">
          <div className="bg-muted p-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Code Editor</div>
          <div className="flex-1">
            <Editor
              height="100%"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: 'on',
              }}
            />
          </div>
        </div>
        <div className="w-1/2 flex flex-col bg-white">
          <div className="bg-muted p-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b">Live Preview</div>
          <div className="flex-1 relative">
            {previewHtml ? (
              <iframe 
                srcDoc={previewHtml} 
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin"
                title="Preview"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                Preview will appear here
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
