import { NextRequest, NextResponse } from 'next/server';
import { RegisterRequest, AuthResponse, User } from '@/types';
import { normalizePhone } from '@/lib/phone';
import { verificationCodes, verifiedPhones } from '@/lib/verificationStore';

// Mock users database - In production, use a real database
let mockUsers: User[] = [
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
  '1': 'demo-password'
};

// Pre-verified demo number
verifiedPhones.add(normalizePhone('+52 555 000 0000'));

// Generate JWT token (mock implementation)
function generateToken(user: User): string {
  const payload = {
    userId: user.id,
    phoneNumber: user.phoneNumber,
    exp: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
  };
  
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

// Generate unique ID
function generateId(): string {
  return (mockUsers.length + 1).toString();
}

export async function POST(request: NextRequest) {
  try {
    const body: RegisterRequest = await request.json();
    
    // Validate required fields
    if (!body.firstName || !body.lastName || !body.dateOfBirth || 
        !body.phoneNumber || !body.password || !body.confirmPassword) {
      return NextResponse.json({
        success: false,
        message: 'Todos los campos son requeridos'
      }, { status: 400 });
    }

    // Validate password confirmation
    if (body.password !== body.confirmPassword) {
      return NextResponse.json({
        success: false,
        message: 'Las contraseñas no coinciden'
      }, { status: 400 });
    }

    // Check if phone number is already registered (normalized)
    const normalizedInput = normalizePhone(body.phoneNumber);
    const existingUser = mockUsers.find(u => normalizePhone(u.phoneNumber) === normalizedInput);
    if (existingUser) {
      return NextResponse.json({
        success: false,
        message: 'Este número de teléfono ya está registrado'
      }, { status: 409 });
    }

    // Check if phone number was verified (normalized)
    if (!verifiedPhones.has(normalizedInput)) {
      return NextResponse.json({
        success: false,
        message: 'Número de teléfono no verificado'
      }, { status: 400 });
    }

    // Create new user
    const newUser: User = {
      id: generateId(),
      firstName: body.firstName,
      lastName: body.lastName,
      dateOfBirth: body.dateOfBirth,
      phoneNumber: body.phoneNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      profile: {
        fullName: `${body.firstName} ${body.lastName}`
      }
    };

    // Store user and password
    mockUsers.push(newUser);
    mockPasswords[newUser.id] = body.password;

    // Generate token
    const token = generateToken(newUser);

    const response: AuthResponse = {
      success: true,
      message: 'Cuenta creada exitosamente',
      user: newUser,
      token
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error interno del servidor'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    success: false,
    message: 'Método no permitido. Usa POST para registrarse.'
  }, { status: 405 });
}