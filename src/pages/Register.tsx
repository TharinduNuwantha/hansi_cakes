import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { UserPlus, Mail, Lock, User as UserIcon, Phone } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [countryCode, setCountryCode] = useState('+94');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Live validation
    if (value.trim()) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (name === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setErrors(prev => ({ ...prev, email: '' }));
    }
    if (name === 'password' && value.length >= 6) {
      setErrors(prev => ({ ...prev, password: '' }));
    }
    if (name === 'confirmPassword' && value === formData.password) {
      setErrors(prev => ({ ...prev, confirmPassword: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email is required';
    if (!formData.phone.trim() || formData.phone.length < 7) newErrors.phone = 'Valid phone number is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const fullPhone = `${countryCode}${formData.phone}`;
      const dataToSubmit = { ...formData, phone: fullPhone };
      const res = await authService.register(dataToSubmit);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccess('Registration successful! Check your email to verify your account.');
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (err: any) {
      setError('An error occurred during registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center bg-rose-50/30">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif text-slate-900">Create Account</h2>
          <p className="text-slate-600 mt-2">Join Hansi Cakes to order your favorite treats</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg text-center">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  onBlur={() => {
                    if (!formData.first_name.trim()) setErrors(prev => ({...prev, first_name: 'First name is required'}));
                  }}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition-colors ${errors.first_name ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-rose-500 focus:border-rose-500'}`}
                  placeholder="John"
                />
              </div>
              {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  onBlur={() => {
                    if (!formData.last_name.trim()) setErrors(prev => ({...prev, last_name: 'Last name is required'}));
                  }}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition-colors ${errors.last_name ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-rose-500 focus:border-rose-500'}`}
                  placeholder="Doe"
                />
              </div>
              {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-colors"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <div className="flex">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-1/3 px-3 py-2 border border-slate-200 rounded-l-lg border-r-0 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none bg-slate-50 text-slate-700"
              >
                <option value="+94">+94 (LK)</option>
                <option value="+1">+1 (US/CA)</option>
                <option value="+44">+44 (UK)</option>
                <option value="+61">+61 (AU)</option>
                <option value="+91">+91 (IN)</option>
              </select>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                className="w-2/3 px-4 py-2 border border-slate-200 rounded-r-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-colors"
                placeholder="771234567"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.password.length < 6) setErrors(prev => ({...prev, password: 'Password must be at least 6 characters'}));
                  }}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition-colors ${errors.password ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-rose-500 focus:border-rose-500'}`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.confirmPassword !== formData.password) setErrors(prev => ({...prev, confirmPassword: 'Passwords do not match'}));
                  }}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 outline-none transition-colors ${errors.confirmPassword ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-rose-500 focus:border-rose-500'}`}
                  placeholder="••••••••"
                />
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-rose-600 hover:bg-rose-700 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <UserPlus className="w-5 h-5 mr-2" />
                Create Account
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-slate-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-rose-600 font-medium hover:text-rose-700">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
