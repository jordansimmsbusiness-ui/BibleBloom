import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from '../services/api';
import { Check, Loader } from 'lucide-react';

const Pricing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/stripe/checkout');
      // In a real app, this would redirect to Stripe Checkout
      window.location.href = response.data.url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout. Please try again.');
    }
    setLoading(false);
  };

  const features = [
    'Unlimited AI worksheet generation',
    'All worksheet types included',
    'Save worksheets to your dashboard',
    'High-resolution PDF downloads',
    'Commercial use license for churches',
    'New Bible stories added weekly',
  ];

  return (
    <div className="bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Simple, Transparent Pricing</h2>
        <p className="mt-4 text-xl text-gray-600">Everything you need to create amazing Bible lessons.</p>
      </div>

      <div className="mt-12 max-w-lg mx-auto border border-gray-200 rounded-2xl shadow-sm overflow-hidden lg:max-w-none lg:flex lg:flex-row lg:justify-center">
        <div className="bg-white px-6 py-8 lg:flex-shrink-1 lg:p-12 lg:w-1/2">
          <h3 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Unlimited Access</h3>
          <p className="mt-6 text-base text-gray-500">
            Get instant access to our AI generator and start creating custom worksheets for your students or children today.
          </p>
          <div className="mt-8">
            <div className="flex items-center">
              <h4 className="flex-shrink-0 pr-4 bg-white text-sm tracking-wider font-semibold uppercase text-indigo-600">
                What's included
              </h4>
              <div className="flex-1 border-t-2 border-gray-200"></div>
            </div>
            <ul className="mt-8 space-y-5 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-5">
              {features.map((feature) => (
                <li key={feature} className="flex items-start lg:col-span-1">
                  <div className="flex-shrink-0">
                    <Check className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="ml-3 text-sm text-gray-700">{feature}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="py-8 px-6 text-center bg-gray-50 lg:flex-shrink-0 lg:flex lg:flex-col lg:justify-center lg:p-12 lg:w-1/3">
          <p className="text-lg leading-6 font-medium text-gray-900">Monthly Subscription</p>
          <div className="mt-4 flex items-center justify-center text-5xl font-extrabold text-gray-900">
            <span>$10</span>
            <span className="ml-3 text-xl font-medium text-gray-500">/mo</span>
          </div>
          <div className="mt-6">
            <button
              onClick={handleSubscribe}
              disabled={loading}
              className="flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 w-full disabled:opacity-50"
            >
              {loading ? <Loader className="animate-spin h-5 w-5 mr-2" /> : null}
              {user?.active_subscriber ? 'Manage Subscription' : 'Start Free Trial'}
            </button>
          </div>
          <p className="mt-4 text-sm text-gray-500 italic">No credit card required for trial</p>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
