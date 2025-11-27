import { NextRequest, NextResponse } from 'next/server';
import { verificationCodes } from '@/lib/verificationStore';
import { normalizePhone } from '@/lib/phone';

// Generate random verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber } = await request.json();
    
    if (!phoneNumber) {
      return NextResponse.json({
        success: false,
        message: 'Número de teléfono es requerido'
      }, { status: 400 });
    }

    // Generate verification code
    const code = generateVerificationCode();
    const expires = Date.now() + (5 * 60 * 1000); // 5 minutes

    // Store verification code by normalized phone number
    const normalized = normalizePhone(phoneNumber);
    verificationCodes[normalized] = { code, expires };

    // In production, send actual WhatsApp message
    console.log(`📱 Código de verificación para ${phoneNumber} (normalized: ${normalized}): ${code}`);
    console.log(`🔗 Simulated WhatsApp message: "Tu código de verificación para Red ALTEA es: ${code}. Este código expira en 5 minutos."`);

    return NextResponse.json({
      success: true,
      message: 'Código de verificación enviado por WhatsApp',
      // In development, include the code for testing
      ...(process.env.NODE_ENV === 'development' && { code })
    });

  } catch (error) {
    console.error('Send verification error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al enviar código de verificación'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    success: false,
    message: 'Método no permitido. Usa POST para enviar verificación.'
  }, { status: 405 });
}

// Export verification codes for use in verify-phone route
export { verificationCodes };