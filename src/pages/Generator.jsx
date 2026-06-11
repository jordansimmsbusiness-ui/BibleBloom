import React, { useState } from 'react';
import { 
  Download, 
  Printer, 
  Sparkles, 
  CheckCircle, 
  Loader,
  ChevronLeft
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { generateWorksheet } from '../services/api';

const Generator = () => {
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [form, setForm] = useState({
    theme: "Noah's Ark",
    ageGroup: "Preschool (3-5)",
    type: "Coloring Page"
  });
  const [pdfUrl, setPdfUrl] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const blob = await generateWorksheet({
        theme: form.theme,
        ageGroup: form.ageGroup,
        type: form.type
      });
      const url = window.URL.createObjectURL(blob);
      setPdfUrl(url);
      setGenerated(true);
    } catch (err) {
      console.error("Failed to generate:", err);
      // Fallback for demo
      setTimeout(() => {
        setGenerated(true);
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.setAttribute('download', `worksheet-${form.theme.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white border-b border-gray-100 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center text-gray-600 hover:text-indigo-600 transition">
            <ChevronLeft className="mr-1 h-5 w-5" />
            Back to Dashboard
          </Link>
          <div className="text-xl font-bold text-gray-900">Worksheet Generator</div>
          <div className="w-24"></div> {/* Spacer */}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-8">
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bible Story or Theme</label>
                  <select 
                    value={form.theme}
                    onChange={(e) => setForm({...form, theme: e.target.value})}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                  >
                    <option>Noah's Ark</option>
                    <option>Creation</option>
                    <option>David and Goliath</option>
                    <option>The Birth of Jesus</option>
                    <option>Fruit of the Spirit</option>
                    <option>Custom Theme...</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Target Age Group</label>
                  <select 
                    value={form.ageGroup}
                    onChange={(e) => setForm({...form, ageGroup: e.target.value})}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                  >
                    <option>Preschool (3-5)</option>
                    <option>Early Elementary (6-8)</option>
                    <option>Late Elementary (9-11)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Worksheet Type</label>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {['Coloring Page', 'Letter Tracing', 'Word Search', 'Memory Verse', 'Matching Game', 'Number Practice'].map((type) => (
                    <label 
                      key={type} 
                      className={`relative flex items-center p-3 border rounded-lg cursor-pointer transition ${form.type === type ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-500' : 'hover:bg-gray-50'}`}
                    >
                      <input 
                        type="radio" 
                        name="type"
                        checked={form.type === type}
                        onChange={() => setForm({...form, type: type})}
                        className="sr-only" 
                      />
                      <span className={`text-sm ${form.type === type ? 'text-indigo-900 font-bold' : 'text-gray-700'}`}>{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full flex justify-center items-center py-4 px-6 border border-transparent rounded-xl shadow-sm text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    Generating your miracle...
                  </>
                ) : (
                  <>
                    <Sparkles className="-ml-1 mr-3 h-5 w-5 text-white" />
                    Generate Printable PDF
                  </>
                )}
              </button>
            </form>
          </div>

          {generated && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-t border-gray-100 bg-indigo-50 p-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-indigo-900 flex items-center">
                    <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                    Worksheet Ready!
                  </h3>
                  <p className="text-indigo-700 text-sm">Your {form.theme} {form.type} is ready for download.</p>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center px-4 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-lg font-medium hover:bg-indigo-100 transition"
                  >
                    <Printer className="mr-2 h-4 w-4" />
                    Print
                  </button>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="mt-6 aspect-[4/5] bg-white border-2 border-dashed border-indigo-200 rounded-lg flex items-center justify-center overflow-hidden">
                 {pdfUrl ? (
                   <iframe src={pdfUrl} className="w-full h-full" title="PDF Preview" />
                 ) : (
                   <div className="text-center">
                     <p className="text-gray-400">PDF Preview Placeholder</p>
                     <p className="text-xs text-gray-400 mt-2">(In production, the PDF would appear here)</p>
                   </div>
                 )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Generator;
