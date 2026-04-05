import { useState, useRef } from 'react';
import { scanCards as apiScan } from '../api/scan';
import { addToCollection } from '../api/collection';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import PriceTag from '../components/ui/PriceTag';
import PageWrapper from '../components/layout/PageWrapper';

export default function ScanCards() {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [results, setResults] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [added, setAdded] = useState({});
  const fileRef = useRef();
  const cameraRef = useRef();

  function handleFileChange(e) {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    setResults([]);
    setError('');
    const urls = selected.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
  }

  async function handleScan() {
    if (!files.length) return;
    setScanning(true);
    setError('');
    setResults([]);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('cards', f));
      const res = await apiScan(fd);
      setResults(res.data.results);
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      if (err.response?.data?.code === 'OLLAMA_UNAVAILABLE') {
        setError('Ollama is not running. Start it with: ollama serve (or HSA_OVERRIDE_GFX_VERSION=10.3.0 ollama serve for AMD GPU)');
      } else {
        setError(msg);
      }
    } finally {
      setScanning(false);
    }
  }

  async function handleAddToCollection(result, index) {
    if (!result.match) return;
    try {
      await addToCollection({ cardId: result.match.id });
      setAdded((prev) => ({ ...prev, [index]: true }));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add');
    }
  }

  async function handleAddAll() {
    const toAdd = results.filter((r, i) => r.match && !added[i]);
    for (let i = 0; i < results.length; i++) {
      if (results[i].match && !added[i]) {
        await handleAddToCollection(results[i], i);
      }
    }
  }

  const matchedCount = results.filter((r) => r.match).length;

  return (
    <PageWrapper title="Scan Cards">
      <div className="max-w-2xl">
        {/* Instructions */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 mb-5">
          <p className="text-sm text-slate-300">
            Upload photos of your Pokemon cards (up to 10 at once) and the local AI will identify them.
            Uses <strong className="text-indigo-400">Ollama + LLaVA 7B</strong> — runs on your machine, no cloud required.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            AMD GPU: start Ollama with <code className="bg-slate-700 px-1 rounded text-xs">HSA_OVERRIDE_GFX_VERSION=10.3.0 ollama serve</code>
          </p>
        </div>

        {/* Upload area */}
        <div className="bg-slate-800 border-2 border-dashed border-slate-600 rounded-xl p-8 text-center mb-4">
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
          <div className="flex gap-3 justify-center">
            <button onClick={() => fileRef.current.click()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors">
              Upload Photos
            </button>
            <button onClick={() => cameraRef.current.click()}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-colors">
              📷 Use Camera
            </button>
          </div>
          {files.length > 0 ? (
            <p className="text-slate-400 text-sm mt-3">{files.length} image(s) selected</p>
          ) : (
            <p className="text-slate-500 text-sm mt-3">Select up to 10 card photos</p>
          )}
        </div>

        {/* Previews */}
        {previews.length > 0 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {previews.map((url, i) => (
              <img key={i} src={url} alt="" className="w-20 h-28 object-cover rounded-lg border border-slate-600 flex-shrink-0" />
            ))}
          </div>
        )}

        {/* Scan button */}
        {files.length > 0 && (
          <button onClick={handleScan} disabled={scanning}
            className="w-full py-3 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors mb-4">
            {scanning ? (
              <span className="flex items-center justify-center gap-2"><Spinner size="sm" /> Scanning with AI...</span>
            ) : 'Identify Cards'}
          </button>
        )}

        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-xl text-sm mb-4">{error}</div>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-slate-300">
                Results: <span className="text-green-400">{matchedCount} matched</span> / {results.length} scanned
              </p>
              {matchedCount > 0 && (
                <button onClick={handleAddAll}
                  className="px-3 py-1.5 bg-green-700 hover:bg-green-600 text-white text-xs font-medium rounded-lg transition-colors">
                  Add All to Collection
                </button>
              )}
            </div>

            <div className="space-y-3">
              {results.map((result, i) => (
                <div key={i} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                  <div className="flex items-start gap-4">
                    {/* Uploaded preview */}
                    <img src={previews[i]} alt="" className="w-16 h-22 object-cover rounded-lg border border-slate-600 flex-shrink-0" />

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="text-xs text-slate-500 truncate">{result.filename}</p>
                        <Badge color={result.status === 'matched' ? 'green' : result.status === 'error' ? 'red' : 'yellow'}>
                          {result.status}
                        </Badge>
                      </div>

                      {result.error && <p className="text-red-400 text-sm">{result.error}</p>}

                      {result.detected && !result.match && (
                        <p className="text-sm text-yellow-400">
                          AI detected: "{result.detected.name}" — no TCG match found
                        </p>
                      )}

                      {result.match && (
                        <div className="flex items-center gap-3">
                          {result.match.imageUrlSmall && (
                            <img src={result.match.imageUrlSmall} alt="" className="w-12 rounded border border-slate-600" />
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-white">{result.match.name}</p>
                            <p className="text-xs text-slate-500">{result.match.setName} · #{result.match.number}</p>
                            <PriceTag price={result.match.marketPrice} size="sm" />
                          </div>
                          <button
                            onClick={() => handleAddToCollection(result, i)}
                            disabled={added[i]}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors
                              ${added[i] ? 'bg-green-900 text-green-400 cursor-default' : 'bg-green-700 hover:bg-green-600 text-white'}`}>
                            {added[i] ? '✓ Added' : 'Add'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
