import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { ROUTES } from '../constants';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  
  const [formData, setFormData] = useState({
    Username: '',
    Password: '',
    ConfirmPassword: '',
    FullName: '',
    IDCardNumber: '',
    PhoneNumber: '',
    Email: '',
    DateOfBirth: '',
    Address: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.Username.trim()) {
      newErrors.Username = 'Username is required';
    }

    if (!formData.Password) {
      newErrors.Password = 'Password is required';
    } else if (formData.Password.length < 6) {
      newErrors.Password = 'Password must be at least 6 characters';
    }

    if (!formData.ConfirmPassword) {
      newErrors.ConfirmPassword = 'Please confirm your password';
    } else if (formData.Password !== formData.ConfirmPassword) {
      newErrors.ConfirmPassword = 'Passwords do not match';
    }

    if (!formData.FullName.trim()) {
      newErrors.FullName = 'Full name is required';
    }

    if (!formData.IDCardNumber.trim()) {
      newErrors.IDCardNumber = 'ID card number is required';
    }

    if (!formData.PhoneNumber.trim()) {
      newErrors.PhoneNumber = 'Phone number is required';
    } else if (!/^\d{10,11}$/.test(formData.PhoneNumber)) {
      newErrors.PhoneNumber = 'Invalid phone number (10-11 digits)';
    }

    if (formData.Email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.Email)) {
      newErrors.Email = 'Invalid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});
    
    try {
      await register(formData);
      setSuccess(true);
      setTimeout(() => {
        navigate(ROUTES.LOGIN);
      }, 2500);
    } catch (error: any) {
      console.error('Registration error:', error);
      setErrors({ 
        submit: error.response?.data?.message || 'Registration failed. Please try again.' 
      });
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Registration Successful!</h2>
          <p className="text-gray-600 mb-4">Your customer account has been created successfully.</p>
          <p className="text-sm text-gray-500">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4 py-8">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Customer Registration</h1>
          <p className="text-gray-600">Create your account to book rooms online</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Username *"
              name="Username"
              type="text"
              value={formData.Username}
              onChange={handleChange}
              error={errors.Username}
              placeholder="Choose a username"
              autoComplete="username"
            />

            <Input
              label="Full Name *"
              name="FullName"
              type="text"
              value={formData.FullName}
              onChange={handleChange}
              error={errors.FullName}
              placeholder="Enter your full name"
              autoComplete="name"
            />

            <Input
              label="Password *"
              name="Password"
              type="password"
              value={formData.Password}
              onChange={handleChange}
              error={errors.Password}
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />

            <Input
              label="Confirm Password *"
              name="ConfirmPassword"
              type="password"
              value={formData.ConfirmPassword}
              onChange={handleChange}
              error={errors.ConfirmPassword}
              placeholder="Re-enter password"
              autoComplete="new-password"
            />

            <Input
              label="ID Card Number *"
              name="IDCardNumber"
              type="text"
              value={formData.IDCardNumber}
              onChange={handleChange}
              error={errors.IDCardNumber}
              placeholder="Enter ID/Passport number"
            />

            <Input
              label="Phone Number *"
              name="PhoneNumber"
              type="tel"
              value={formData.PhoneNumber}
              onChange={handleChange}
              error={errors.PhoneNumber}
              placeholder="10-11 digits"
              autoComplete="tel"
            />

            <Input
              label="Email"
              name="Email"
              type="email"
              value={formData.Email}
              onChange={handleChange}
              error={errors.Email}
              placeholder="your@email.com (optional)"
              autoComplete="email"
            />

            <Input
              label="Date of Birth"
              name="DateOfBirth"
              type="date"
              value={formData.DateOfBirth}
              onChange={handleChange}
              error={errors.DateOfBirth}
            />
          </div>

          <Input
            label="Address"
            name="Address"
            type="text"
            value={formData.Address}
            onChange={handleChange}
            error={errors.Address}
            placeholder="Your address (optional)"
            autoComplete="street-address"
          />

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          <div className="flex gap-4">
            <Button 
              type="submit" 
              className="flex-1"
              isLoading={isLoading}
            >
              Create Account
            </Button>
            <Button 
              type="button"
              variant="secondary"
              onClick={() => navigate(ROUTES.LOGIN)}
              className="flex-1"
              disabled={isLoading}
            >
              Back to Login
            </Button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link 
              to={ROUTES.LOGIN} 
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;