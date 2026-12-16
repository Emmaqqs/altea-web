import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/types';

// Mock users database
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

// Validate JWT token (mock implementation)
function validateToken(token: string): { valid: boolean; userId?: string } {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());
    
    if (payload.exp < Date.now()) {
      return { valid: false };
    }
    
    return { valid: true, userId: payload.userId };
  } catch {
    return { valid: false };
  }
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        message: 'Token de autorización requerido'
      }, { status: 401 });
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix
    const validation = validateToken(token);
    
    if (!validation.valid || !validation.userId) {
      return NextResponse.json({
        success: false,
        message: 'Token inválido o expirado'
      }, { status: 401 });
    }

    // Find user
    const user = mockUsers.find(u => u.id === validation.userId);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'Usuario no encontrado'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Token validation error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error interno del servidor'
    }, { status: 500 });
  }
}

export async function POST() {
  return NextResponse.json({
    success: false,
    message: 'Método no permitido. Usa GET para validar token.'
  }, { status: 405 });
}