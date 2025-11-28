import { NextRequest, NextResponse } from 'next/server';
import { LoginRequest, AuthResponse, User } from '@/types';
import { normalizePhone } from '@/lib/phone';

// Mock users database - In production, use a real database
const mockUsers: User[] = [
  {
    id: '1',
    firstName: 'Juan',
    lastName: 'Pérez García',
    dateOfBirth: '1990-05-15',
    phoneNumber: '+52 555 000 0000',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    profile: {
      fullName: 'Juan Pérez García'
    }
  }
];

// Mock password storage - In production, use proper password hashing
const mockPasswords: Record<string, string> = {
  '1': 'demo-password' // userId: password
};

// Generate JWT token (mock implementation)
function generateToken(user: User): string {
  // In production, use a proper JWT library with secret key
  const payload = {
    userId: user.id,
    phoneNumber: user.phoneNumber,
    exp: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
  };
  
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    
    // Validate required fields
    if (!body.phoneNumber || !body.password) {
      return NextResponse.json({
        success: false,
        message: 'Número de teléfono y contraseña son requeridos'
      }, { status: 400 });
    }

    // Find user by phone number (normalize formats)
    const normalizedInput = normalizePhone(body.phoneNumber);
    const user = mockUsers.find(u => normalizePhone(u.phoneNumber) === normalizedInput);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'Usuario no encontrado'
      }, { status: 401 });
    }

    // Check password
    const storedPassword = mockPasswords[user.id];
    if (storedPassword !== body.password) {
      return NextResponse.json({
        success: false,
        message: 'Contraseña incorrecta'
      }, { status: 401 });
    }

    // Generate token
    const token = generateToken(user);

    const response: AuthResponse = {
      success: true,
      message: 'Sesión iniciada correctamente',
      user,
      token
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error interno del servidor'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    success: false,
    message: 'Método no permitido. Usa POST para iniciar sesión.'
  }, { status: 405 });
}