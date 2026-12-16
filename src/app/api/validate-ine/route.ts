import { NextRequest, NextResponse } from 'next/server';
import { IneValidationRequest, IneValidationResponse } from '@/types';
import { IneValidationService } from '@/services/ineValidation';

// Initialize the service with API key from environment variables
const getIneValidationService = () => {
  const apiKey = process.env.VERIFICAMEX_API_KEY;
  return new IneValidationService(apiKey);
};

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: IneValidationRequest = await request.json();

    // Validate required fields
    if (!body.ine_front || !body.ine_back || !body.selfie) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: ine_front, ine_back, and selfie are required' 
        },
        { status: 400 }
      );
    }

    // Initialize validation service
    const validationService = getIneValidationService();

    // Validate image formats and sizes
    const maxSizeMB = 5;
    if (!validationService.validateImageFormat(body.ine_front, maxSizeMB) ||
        !validationService.validateImageFormat(body.ine_back, maxSizeMB) ||
        !validationService.validateImageFormat(body.selfie, maxSizeMB)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid image format or size. Images must be under 5MB.' 
        },
        { status: 400 }
      );
    }

    // Set default model if not provided
    if (!body.model) {
      body.model = 'D'; // Auto-detection
    }

    // Check if we have API key for production validation
    const hasApiKey = !!process.env.VERIFICAMEX_API_KEY;
    
    let validationResponse: IneValidationResponse;

    if (hasApiKey) {
      // Use real VerificaMex API
      validationResponse = await validationService.validateIne(body);
    } else {
      // Use mock response for development/demo
      console.log('Using mock INE validation response (no API key provided)');
      validationResponse = validationService.createMockResponse();
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Return successful response
    return NextResponse.json(validationResponse, { 
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      }
    });

  } catch (error) {
    console.error('INE validation error:', error);

    // Handle different types of errors
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid JSON format in request body' 
        },
        { status: 400 }
      );
    }

    if (error instanceof Error) {
      // Check if it's a VerificaMex API error
      if (error.message.includes('VerificaMex API Error')) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'External validation service error',
            details: error.message 
          },
          { status: 502 }
        );
      }

      return NextResponse.json(
        { 
          success: false, 
          error: error.message 
        },
        { status: 500 }
      );
    }

    // Fallback for unknown errors
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error during INE validation' 
      },
      { status: 500 }
    );
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json(
    { 
      success: false, 
      error: 'Method not allowed. Use POST to validate INE documents.' 
    },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { 
      success: false, 
      error: 'Method not allowed. Use POST to validate INE documents.' 
    },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { 
      success: false, 
      error: 'Method not allowed. Use POST to validate INE documents.' 
    },
    { status: 405 }
  );
}