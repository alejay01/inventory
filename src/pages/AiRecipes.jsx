import { useState, useEffect } from 'react';
import useInventoryStore from '../store/inventoryStore';
import { ChefHat, Sparkles, Key, Loader2, Save } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function AiRecipes() {
  const items = useInventoryStore((state) => state.items);
  
  const [apiKey, setApiKey] = useState('');
  const [isKeySaved, setIsKeySaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      setIsKeySaved(true);
    }
  }, []);

  const saveApiKey = (e) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey.trim());
      setIsKeySaved(true);
      setError('');
    }
  };

  const clearApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setIsKeySaved(false);
    setRecipe('');
  };

  const generateRecipe = async () => {
    if (!apiKey) {
      setError('Please save your Gemini API Key first.');
      return;
    }

    setLoading(true);
    setError('');
    setRecipe('');

    try {
      const inventoryList = items.map(i => `${i.quantity} ${i.baseUnit} of ${i.name} (${i.category})`).join(', ');
      
      const prompt = `You are an expert chef at The Boudin Company. Based on the following current inventory:
      
      ${inventoryList}
      
      Suggest 2 creative recipes that utilize these ingredients. For each recipe, provide a catchy title, a short description, and step-by-step instructions. Also, point out if any common household ingredients (like salt, pepper, oil) are assumed to be available. Format your response in nice Markdown.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to generate recipe. Check your API key.');
      }

      setRecipe(data.candidates[0].content.parts[0].text);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>AI Recipes</h1>
          <p className="text-secondary">Generate recipes using Gemini based on current inventory.</p>
        </div>
      </div>

      {!isKeySaved ? (
        <div className="glass-card p-8 mx-auto" style={{ maxWidth: '500px', marginTop: '2rem' }}>
          <div className="text-center mb-4">
            <Key size={48} className="mx-auto text-primary mb-4" />
            <h2>Gemini API Key Required</h2>
            <p className="text-muted text-sm mt-2">Your key is stored locally in your browser and never sent to our servers.</p>
          </div>
          <form onSubmit={saveApiKey}>
            <div className="input-group">
              <input 
                type="password" 
                className="input-field" 
                placeholder="AIzaSy..." 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-full mt-2">
              <Save size={18} /> Save API Key
            </button>
          </form>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          <div className="glass-card p-8">
            <div className="flex-between mb-4">
              <div>
                <h2>Generate Ideas</h2>
                <p className="text-muted text-sm">Uses your current stock of {items.length} items.</p>
              </div>
              <button className="btn btn-secondary text-sm" onClick={clearApiKey}>Change Key</button>
            </div>
            
            <button 
              className="btn btn-primary w-full" 
              style={{ padding: '1rem', fontSize: '1.1rem' }}
              onClick={generateRecipe}
              disabled={loading}
            >
              {loading ? (
                <><Loader2 className="animate-spin" /> Cooking up ideas...</>
              ) : (
                <><Sparkles /> Generate Recipes with Gemini</>
              )}
            </button>

            {error && (
              <div className="mt-4 p-4 bg-danger text-white rounded" style={{ borderRadius: '8px' }}>
                {error}
              </div>
            )}
          </div>

          {recipe && (
            <div className="glass-card p-8 recipe-content">
              <ReactMarkdown>{recipe}</ReactMarkdown>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
