import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from '../services/api';
import { 
  Plus, 
  FileText, 
  Download, 
  Trash2, 
  Settings, 
  CreditCard,
  LogOut,
  BookOpen,
  ChevronRight
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [worksheets, setWorksheets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWorksheets = async () => {
      try {
        const response = await axios.get('/worksheets');
        setWorksheets(response.data);
      } catch (error) {
        console.error('Failed to fetch worksheets:', error);
        // Mock data for demo
        setWorksheets([
          { id: 1, theme: "Noah's Ark", type: "Coloring Page", created_at: "2025-05-28" },
          { id: 2, theme: "Creation", type: "Word Search", created_at: "2025-05-27" },
        ]);
      }
      setLoading(false);
    };

    fetchWorksheets();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this worksheet?')) return;
    try {
      await axios.delete(`/worksheets/${id}`);
      setWorksheets(worksheets.filter(w => w.id !== id));
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6">
          <Link to="/" className="flex items-center">
            <BookOpen className="h-8 w-8 text-indigo-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">FaithPrintables</span>
          </Link>
        </div>
        <nav className="mt-6 flex-1 px-4 space-y-1">
          <Link to="/dashboard" className="bg-indigo-50 text-indigo-600 group flex items-center px-3 py-2 text-sm font-medium rounded-md">
            <FileText className="mr-3 h-5 w-5 text-indigo-500" />
            My Worksheets
          </Link>
          <Link to="/generate" className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-3 py-2 text-sm font-medium rounded-md">
            <Plus className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
            New Worksheet
          </Link>
          <Link to="/pricing" className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-3 py-2 text-sm font-medium rounded-md">
            <CreditCard className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
            Subscription
          </Link>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button onClick={logout} className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900">
            <LogOut className="mr-3 h-5 w-5 text-gray-400" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 p-4 md:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">My Worksheets</h1>
          <div className="flex items-center space-x-4">
            <Link to="/generate" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center">
              <Plus className="mr-2 h-4 w-4" />
              Create New
            </Link>
            <div className="md:hidden">
              {/* Mobile menu button could go here */}
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {/* Subscription Status Card */}
          {!user?.active_subscriber && (
            <div className="mb-8 bg-indigo-600 rounded-2xl shadow-lg p-6 text-white flex flex-col md:flex-row justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">Unlock Unlimited Access</h2>
                <p className="mt-1 text-indigo-100">Get unlimited AI worksheet generations for just $10/month.</p>
              </div>
              <Link to="/pricing" className="mt-4 md:mt-0 bg-white text-indigo-600 px-6 py-2 rounded-lg font-bold hover:bg-indigo-50 transition">
                Upgrade Now
              </Link>
            </div>
          )}

          {/* Worksheets Grid */}
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : worksheets.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {worksheets.map((ws) => (
                <div key={ws.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                  <div className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="bg-indigo-100 p-3 rounded-lg">
                        <FileText className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div className="flex space-x-2">
                        <button className="text-gray-400 hover:text-indigo-600 transition">
                          <Download className="h-5 w-5" />
                        </button>
                        <button onClick={() => handleDelete(ws.id)} className="text-gray-400 hover:text-red-600 transition">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-gray-900">{ws.theme}</h3>
                    <p className="text-sm text-gray-500">{ws.type}</p>
                    <div className="mt-6 flex items-center justify-between">
                      <span className="text-xs text-gray-400">{ws.created_at}</span>
                      <button className="text-indigo-600 text-sm font-medium flex items-center hover:text-indigo-700 transition">
                        View <ChevronRight className="ml-1 h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
              <FileText className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No worksheets yet</h3>
              <p className="mt-1 text-gray-500">Get started by creating your first Bible worksheet.</p>
              <div className="mt-6">
                <Link to="/generate" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="mr-2 h-4 w-4" />
                  New Worksheet
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
