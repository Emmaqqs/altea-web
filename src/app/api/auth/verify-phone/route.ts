import { NextRequest, NextResponse } from 'next/server';
import { PhoneVerificationRequest } from '@/types';

// Import verification codes from send-verification route
// In production, this would be stored in a database
const verificationCodes: Record<string, { code: string; expires: number }> = {};

// Mock verified phone numbers storage
const verifiedPhones = new Set(['+52 555 000 0000']); // Pre-verified for demo

export async function POST(request: NextRequest) {
  try {
    const body: PhoneVerificationRequest = await request.json();
    
    if (!body.phoneNumber || !body.verificationCode) {
      return NextResponse.json({
        success: false,
        message: 'Número de teléfono y código de verificación son requeridos'
      }, { status: 400 });
    }

    // Get stored verification code
    const storedVerification = verificationCodes[body.phoneNumber];
    
    // For development, accept "123456" as a universal code
    const isDevelopment = process.env.NODE_ENV === 'development';
    const isUniversalCode = isDevelopment && body.verificationCode === '123456';
    
    if (!storedVerification && !isUniversalCode) {
      return NextResponse.json({
        success: false,
        message: 'No se encontró código de verificación para este número'
      }, { status: 400 });
    }

    // Check if code is expired (skip for universal code)
    if (storedVerification && Date.now() > storedVerification.expires && !isUniversalCode) {
      delete verificationCodes[body.phoneNumber];
      return NextResponse.json({
        success: false,
        message: 'El código de verificación ha expirado'
      }, { status: 400 });
    }

    // Check if code is correct
    const isCodeCorrect = isUniversalCode || 
      (storedVerification && storedVerification.code === body.verificationCode);
    
    if (!isCodeCorrect) {
      return NextResponse.json({
        success: false,
        message: 'Código de verificación incorrecto'
      }, { status: 400 });
    }

    // Mark phone as verified
    verifiedPhones.add(body.phoneNumber);
    
    // Clean up verification code
    if (storedVerification) {
      delete verificationCodes[body.phoneNumber];
    }

    return NextResponse.json({
      success: true,
      message: 'Teléfono verificado correctamente'
    });

  } catch (error) {
    console.error('Phone verification error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al verificar teléfono'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    success: false,
    message: 'Método no permitido. Usa POST para verificar teléfono.'
  }, { status: 405 });
}

// Export verified phones for use in registration
export { verifiedPhones };