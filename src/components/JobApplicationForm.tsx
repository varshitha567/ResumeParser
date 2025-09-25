'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Upload, FileText, Link, MessageSquare, Send, CheckCircle, Loader2, FileCheck, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { uploadFileAndExtractContent, validateFile } from '@/lib/fileUpload';

// Form validation schema
const jobApplicationSchema = z.object({
  resume: z.instanceof(File, { message: 'Please upload your resume' })
    .refine((file) => file.size <= 10 * 1024 * 1024, 'File size must be less than 10MB')
    .refine(
      (file) => [
        'application/pdf', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'text/plain'
      ].includes(file.type),
      'Only PDF, DOCX, DOC, and TXT files are allowed'
    ),
  jobUrl: z.string()
    .min(1, 'Job URL is required')
    .url('Please enter a valid URL'),
  additionalComments: z.string()
    .min(10, 'Please provide at least 10 characters of additional information')
    .max(1000, 'Comments must be less than 1000 characters'),
});

type JobApplicationFormData = z.infer<typeof jobApplicationSchema>;

interface JobApplicationFormProps {
  onSubmit: (data: JobApplicationFormData) => Promise<void>;
}

export default function JobApplicationForm({ onSubmit }: JobApplicationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [extractedContent, setExtractedContent] = useState<string | null>(null);
  const [fileProcessingError, setFileProcessingError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm<JobApplicationFormData>({
    resolver: zodResolver(jobApplicationSchema),
  });

  const watchedResume = watch('resume');

  const handleFileChange = async (file: File) => {
    if (!file) return;

    // Validate file
    const validation = validateFile(file);
    if (!validation.isValid) {
      setFileProcessingError(validation.error || 'Invalid file');
      return;
    }

    setIsProcessingFile(true);
    setFileProcessingError(null);
    setExtractedContent(null);

    try {
      const result = await uploadFileAndExtractContent(file);
      
      if (result.success && result.content) {
        setExtractedContent(result.content);
        toast.success('File processed successfully!', {
          description: 'Content extracted from your resume.',
        });
      } else {
        setFileProcessingError(result.error || 'Failed to extract content');
        toast.error('Failed to process file', {
          description: result.error || 'Please try again.',
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setFileProcessingError(errorMessage);
      toast.error('File processing failed', {
        description: errorMessage,
      });
    } finally {
      setIsProcessingFile(false);
    }
  };

  const onFormSubmit = async (data: JobApplicationFormData) => {
    setIsSubmitting(true);
    setSubmitProgress(0);
    
    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setSubmitProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // Include extracted content in the submission
      const submissionData = {
        ...data,
        extractedContent: extractedContent,
      };

      await onSubmit(submissionData);
      
      setSubmitProgress(100);
      setIsSubmitted(true);
      toast.success('Application submitted successfully!', {
        description: 'Your job application has been processed and sent.',
      });
      
      // Reset form after 3 seconds
      setTimeout(() => {
        reset();
        setIsSubmitted(false);
        setSubmitProgress(0);
      }, 3000);
      
    } catch (error) {
      toast.error('Failed to submit application', {
        description: 'Please try again or contact support if the problem persists.',
      });
      setSubmitProgress(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Application Submitted!</h3>
              <p className="text-gray-600 mt-2">
                Your job application has been successfully processed and sent.
              </p>
            </div>
            <div className="pt-4">
              <Progress value={100} className="w-full" />
              <p className="text-sm text-gray-500 mt-2">Complete</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-gray-900">
          AI-Powered Job Application Assistant
        </CardTitle>
        <CardDescription className="text-center text-gray-600">
          Upload your resume, paste the job URL, and let our AI help you craft the perfect application.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
          {/* Resume Upload */}
          <div className="space-y-2">
            <label htmlFor="resume" className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Resume Upload
            </label>
            <div className="relative">
              <input
                {...register('resume', {
                  onChange: (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileChange(file);
                    }
                  }
                })}
                type="file"
                id="resume"
                accept=".pdf,.docx,.doc,.txt"
                className="hidden"
                disabled={isProcessingFile}
              />
              <label
                htmlFor="resume"
                className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg transition-colors ${
                  isProcessingFile 
                    ? 'border-blue-300 bg-blue-50 cursor-not-allowed' 
                    : 'border-gray-300 bg-gray-50 hover:bg-gray-100 cursor-pointer'
                }`}
              >
                {isProcessingFile ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="w-8 h-8 text-blue-600 mb-2 animate-spin" />
                    <p className="text-sm font-medium text-gray-900">Processing file...</p>
                    <p className="text-xs text-gray-500">Extracting content</p>
                  </div>
                ) : watchedResume ? (
                  <div className="flex flex-col items-center">
                    {extractedContent ? (
                      <FileCheck className="w-8 h-8 text-green-600 mb-2" />
                    ) : fileProcessingError ? (
                      <AlertCircle className="w-8 h-8 text-red-600 mb-2" />
                    ) : (
                      <FileText className="w-8 h-8 text-blue-600 mb-2" />
                    )}
                    <p className="text-sm font-medium text-gray-900">{watchedResume.name}</p>
                    <p className="text-xs text-gray-500">
                      {(watchedResume.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {extractedContent && (
                      <p className="text-xs text-green-600 mt-1">✓ Content extracted</p>
                    )}
                    {fileProcessingError && (
                      <p className="text-xs text-red-600 mt-1">✗ Processing failed</p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm font-medium text-gray-900">Click to upload resume</p>
                    <p className="text-xs text-gray-500">PDF, DOCX, DOC, or TXT (max 10MB)</p>
                  </div>
                )}
              </label>
            </div>
            {errors.resume && (
              <p className="text-sm text-red-600">{errors.resume.message}</p>
            )}
            {fileProcessingError && (
              <p className="text-sm text-red-600">{fileProcessingError}</p>
            )}
          </div>

          {/* Extracted Content Display */}
          {extractedContent && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <FileCheck className="w-4 h-4" />
                Extracted Resume Content
              </label>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-40 overflow-y-auto">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {extractedContent.length > 500 
                    ? `${extractedContent.substring(0, 500)}...` 
                    : extractedContent
                  }
                </p>
                {extractedContent.length > 500 && (
                  <p className="text-xs text-gray-500 mt-2">
                    Showing first 500 characters. Full content will be used for processing.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Job URL */}
          <div className="space-y-2">
            <label htmlFor="jobUrl" className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Link className="w-4 h-4" />
              Job Application URL
            </label>
            <Input
              {...register('jobUrl')}
              id="jobUrl"
              type="url"
              placeholder="https://company.com/job-posting"
              className="w-full"
            />
            {errors.jobUrl && (
              <p className="text-sm text-red-600">{errors.jobUrl.message}</p>
            )}
          </div>

          {/* Additional Comments */}
          <div className="space-y-2">
            <label htmlFor="additionalComments" className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Additional Comments / Instructions
            </label>
            <Textarea
              {...register('additionalComments')}
              id="additionalComments"
              placeholder="Tell us about your specific requirements, preferred tone, or any additional instructions for your application..."
              className="w-full min-h-[120px]"
            />
            {errors.additionalComments && (
              <p className="text-sm text-red-600">{errors.additionalComments.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting || isProcessingFile || !!fileProcessingError}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing Application...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Submit Application
              </div>
            )}
          </Button>

          {/* Progress Bar */}
          {isSubmitting && (
            <div className="space-y-2">
              <Progress value={submitProgress} className="w-full" />
              <p className="text-sm text-gray-600 text-center">
                {submitProgress < 30 && 'Analyzing your resume...'}
                {submitProgress >= 30 && submitProgress < 60 && 'Processing job requirements...'}
                {submitProgress >= 60 && submitProgress < 90 && 'Crafting your application...'}
                {submitProgress >= 90 && 'Finalizing submission...'}
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
