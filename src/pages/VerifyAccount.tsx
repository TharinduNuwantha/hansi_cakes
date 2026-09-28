import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

export default function VerifyAccount() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid or missing verification link.');
      return;
    }

    authService.verify(token)
      .then(res => {
        if (res.error) {
          setStatus('error');
          setMessage(res.error);
        } else {
          setStatus('success');
          setMessage('Your account has been successfully verified! You can now log in.');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('An error occurred during verification. Please try again later.');
      });
  }, [token]);

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-rose-50/30">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        {status === 'loading' && (
          <div className="flex flex-col items-center">
            <Loader size={48} className="text-brand-strawberry animate-spin mb-4" />
            <h2 className="text-2xl font-serif text-slate-900 mb-2">Verifying Account</h2>
            <p className="text-slate-600">Please wait while we verify your email address...</p>
          </div>
        )}
        
        {status === 'success' && (
          <div className="flex flex-col items-center">
            <CheckCircle size={48} className="text-emerald-500 mb-4" />
            <h2 className="text-2xl font-serif text-slate-900 mb-2">Account Verified</h2>
            <p className="text-slate-600 mb-6">{message}</p>
            <Link 
              to="/login"
              className="bg-brand-strawberry hover:bg-brand-brown text-white font-medium py-3 px-8 rounded-lg transition-colors inline-block"
            >
              Sign In Now
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center">
            <AlertCircle size={48} className="text-red-500 mb-4" />
            <h2 className="text-2xl font-serif text-slate-900 mb-2">Verification Failed</h2>
            <p className="text-slate-600 mb-6">{message}</p>
            <Link 
              to="/contact"
              className="text-brand-strawberry hover:underline font-medium"
            >
              Contact Support
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
