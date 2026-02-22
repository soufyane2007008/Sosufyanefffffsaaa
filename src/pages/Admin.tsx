import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminStore } from '@/store/useAdminStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export function Admin() {
  const { isAdminAuthenticated } = useAdminStore();
  const [geminiKeys, setGeminiKeys] = useState<string[]>([]);
  const [groqKeys, setGroqKeys] = useState<string[]>([]);
  const [newGeminiKey, setNewGeminiKey] = useState('');
  const [newGroqKey, setNewGroqKey] = useState('');

  useEffect(() => {
    if (isAdminAuthenticated) {
      loadKeys();
    }
  }, [isAdminAuthenticated]);

  const loadKeys = async () => {
    try {
      const docRef = doc(db, 'settings', 'api_keys');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setGeminiKeys(docSnap.data().geminiKeys || []);
        setGroqKeys(docSnap.data().groqKeys || []);
      }
    } catch (e) {
      console.error("Error loading keys", e);
    }
  };

  const saveKeys = async (newGemini: string[], newGroq: string[]) => {
    try {
      await setDoc(doc(db, 'settings', 'api_keys'), {
        geminiKeys: newGemini,
        groqKeys: newGroq
      });
      setGeminiKeys(newGemini);
      setGroqKeys(newGroq);
    } catch (e) {
      console.error("Error saving keys", e);
      alert("Failed to save keys. Check Firestore permissions.");
    }
  };

  const addGeminiKey = () => {
    if (newGeminiKey) {
      saveKeys([...geminiKeys, newGeminiKey], groqKeys);
      setNewGeminiKey('');
    }
  };

  const addGroqKey = () => {
    if (newGroqKey) {
      saveKeys(geminiKeys, [...groqKeys, newGroqKey]);
      setNewGroqKey('');
    }
  };

  const removeGeminiKey = (index: number) => {
    const newKeys = [...geminiKeys];
    newKeys.splice(index, 1);
    saveKeys(newKeys, groqKeys);
  };

  const removeGroqKey = (index: number) => {
    const newKeys = [...groqKeys];
    newKeys.splice(index, 1);
    saveKeys(geminiKeys, newKeys);
  };

  if (!isAdminAuthenticated) return <Navigate to="/" />;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>
      
      <Tabs defaultValue="keys">
        <TabsList className="mb-8">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="keys">API Keys</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>
        
        <TabsContent value="keys">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Gemini API Keys</CardTitle>
                <CardDescription>Manage keys for Google Gemini models.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input 
                    placeholder="Enter Gemini API Key" 
                    value={newGeminiKey}
                    onChange={(e) => setNewGeminiKey(e.target.value)}
                  />
                  <Button onClick={addGeminiKey}>Add</Button>
                </div>
                <div className="space-y-2 mt-4">
                  {geminiKeys.map((key, i) => (
                    <div key={i} className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm truncate max-w-[200px]">{key}</span>
                      <Button variant="destructive" size="sm" onClick={() => removeGeminiKey(i)}>Remove</Button>
                    </div>
                  ))}
                  {geminiKeys.length === 0 && <p className="text-sm text-muted-foreground">No keys added.</p>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Groq API Keys</CardTitle>
                <CardDescription>Manage fallback keys for Groq models.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input 
                    placeholder="Enter Groq API Key" 
                    value={newGroqKey}
                    onChange={(e) => setNewGroqKey(e.target.value)}
                  />
                  <Button onClick={addGroqKey}>Add</Button>
                </div>
                <div className="space-y-2 mt-4">
                  {groqKeys.map((key, i) => (
                    <div key={i} className="flex justify-between items-center p-2 border rounded">
                      <span className="text-sm truncate max-w-[200px]">{key}</span>
                      <Button variant="destructive" size="sm" onClick={() => removeGroqKey(i)}>Remove</Button>
                    </div>
                  ))}
                  {groqKeys.length === 0 && <p className="text-sm text-muted-foreground">No keys added.</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Users</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">User management coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <CardTitle>Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Project management coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <Card>
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Statistics coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
