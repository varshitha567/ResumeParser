import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // Extract form data
    const resume = formData.get('resume') as File;
    const jobUrl = formData.get('jobUrl') as string;
    const additionalComments = formData.get('additionalComments') as string;
    const extractedContent = formData.get('extractedContent') as string;

    // Validate required fields
    if (!resume || !jobUrl || !additionalComments) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate file type and size
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ];
    
    if (!allowedTypes.includes(resume.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only PDF, DOCX, DOC, and TXT files are allowed.' },
        { status: 400 }
      );
    }

    if (resume.size > 10 * 1024 * 1024) { // 10MB limit
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 10MB.' },
        { status: 400 }
      );
    }

    // Validate URL
    try {
      new URL(jobUrl);
    } catch {
      return NextResponse.json(
        { error: 'Invalid job URL' },
        { status: 400 }
      );
    }

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock successful response
    const applicationId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return NextResponse.json({
      success: true,
      applicationId,
      message: 'Application submitted successfully',
      data: {
        resumeName: resume.name,
        resumeSize: resume.size,
        jobUrl,
        additionalComments,
        extractedContent: extractedContent || 'No content extracted',
        submittedAt: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
