'use client';

import { useState } from 'react';
import JobApplicationForm from '@/components/JobApplicationForm';
import { Sparkles, Brain, Zap, Shield } from 'lucide-react';

// API function to submit application
const submitApplication = async (data: any) => {
  const formData = new FormData();
  formData.append('resume', data.resume);
  formData.append('jobUrl', data.jobUrl);
  formData.append('additionalComments', data.additionalComments);
  
  // Add extracted content if available
  if (data.extractedContent) {
    formData.append('extractedContent', data.extractedContent);
  }

  const response = await fetch('/api/submit', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to submit application');
  }

  return await response.json();
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await submitApplication(data);
    } catch (error) {
      console.error('Submission error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Job Assistant</h1>
                <p className="text-sm text-gray-600">AI-Powered Applications</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            AI-Powered Job
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {' '}Application Assistant
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Upload your resume, paste the job URL, and let our AI craft the perfect application 
            tailored to each position. Save time and increase your chances of landing interviews.
          </p>
          
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
              <Brain className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Smart Analysis</h3>
              <p className="text-sm text-gray-600">
                AI analyzes your resume and job requirements to create personalized applications.
              </p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
              <Zap className="w-8 h-8 text-purple-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Lightning Fast</h3>
              <p className="text-sm text-gray-600">
                Generate professional applications in minutes, not hours.
              </p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
              <Shield className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Secure & Private</h3>
              <p className="text-sm text-gray-600">
                Your data is encrypted and never shared with third parties.
              </p>
            </div>
          </div>
        </div>

        {/* Application Form */}
        <JobApplicationForm onSubmit={handleSubmit} />

        {/* Footer */}
        <footer className="mt-16 text-center">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-8 border border-gray-200 max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Get Started?</h3>
            <p className="text-gray-600 mb-4">
              Join thousands of job seekers who have successfully landed interviews 
              using our AI-powered application assistant.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="text-sm text-gray-500">
                <span className="font-semibold">✓</span> Free to use
              </div>
              <div className="text-sm text-gray-500">
                <span className="font-semibold">✓</span> No registration required
              </div>
              <div className="text-sm text-gray-500">
                <span className="font-semibold">✓</span> Secure & private
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
