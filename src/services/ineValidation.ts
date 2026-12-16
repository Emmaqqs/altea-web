import { IneValidationRequest, IneValidationResponse } from '@/types';

const VERIFICAMEX_API_URL = 'https://api.verificamex.com/identity/v1/validations/basic';

export class IneValidationService {
  private apiKey: string | null = null;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || null;
  }

  /**
   * Validates an INE document using VerificaMex API
   * @param request The validation request with base64 images
   * @returns Promise with the validation response
   */
  async validateIne(request: IneValidationRequest): Promise<IneValidationResponse> {
    if (!this.apiKey) {
      throw new Error('API key is required for INE validation');
    }

    try {
      const response = await fetch(VERIFICAMEX_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`, // Adjust based on VerificaMex auth requirements
          'Accept': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`VerificaMex API Error ${response.status}: ${errorText}`);
      }

      const result: IneValidationResponse = await response.json();
      return result;

    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`INE Validation failed: ${error.message}`);
      } else {
        throw new Error('Unknown error occurred during INE validation');
      }
    }
  }

  /**
   * Validates image file size and format before processing
   * @param base64Image Base64 encoded image
   * @param maxSizeMB Maximum allowed size in MB
   * @returns boolean indicating if image is valid
   */
  validateImageFormat(base64Image: string, maxSizeMB: number = 5): boolean {
    try {
      // Calculate file size from base64 (rough estimate)
      const sizeInBytes = (base64Image.length * 3) / 4;
      const sizeInMB = sizeInBytes / (1024 * 1024);

      if (sizeInMB > maxSizeMB) {
        throw new Error(`Image size (${sizeInMB.toFixed(1)}MB) exceeds maximum allowed size (${maxSizeMB}MB)`);
      }

      return true;
    } catch (error) {
      console.error('Image validation error:', error);
      return false;
    }
  }

  /**
   * Creates a mock response for testing purposes
   * This should be removed when actual API integration is implemented
   */
  createMockResponse(): IneValidationResponse {
    return {
      data: {
        object: "ine_validations",
        status: true,
        message: "Validación exitosa (DEMO)",
        dataOcr: {
          type: "ID",
          subtype: "C",
          issue_country: "MEX",
          doc_number: "1234567890",
          check_sum: "1",
          first_optional: "CURP123456HABCDE01",
          date_birth: "900101",
          birth_check: "1",
          sex: "H",
          expiration_date: "291231",
          nacionality: "MEX",
          second_optional: "<00<<00000<",
          check_digit: "1",
          last_name: "APELLIDO",
          last_name2: "SEGUNDO",
          spacing: "",
          first_name: "NOMBRE",
          first_name2: ""
        },
        documentInformation: {
          documentData: [
            {
              type: "FullName",
              name: "Nombre Completo",
              value: "APELLIDO SEGUNDO NOMBRE",
              source: "OCR"
            },
            {
              type: "PersonalNumber",
              name: "CURP",
              value: "CURP123456HABCDE01",
              source: "OCR"
            },
            {
              type: "DateOfBirth",
              name: "Fecha de Nacimiento",
              value: "01/01/1990",
              source: "OCR"
            },
            {
              type: "DateOfExpiry",
              name: "Fecha de Vencimiento",
              value: "31/12/2029",
              source: "OCR"
            },
            {
              type: "Sex",
              name: "Sexo",
              value: "H",
              source: "OCR"
            },
            {
              type: "DocumentNumber",
              name: "Número de Documento",
              value: "1234567890",
              source: "OCR"
            },
            {
              type: "PermanentAddress",
              name: "Dirección",
              value: "CALLE DEMO 123, COL. CENTRO, CIUDAD, ESTADO",
              source: "OCR"
            }
          ],
          documentVerifications: [
            {
              key: "TemplateSelected",
              name: "Identificación del Documento",
              category: "Identification",
              categoryCode: 0,
              result: "Ok",
              resultCode: 0,
              output: "100",
              inputFields: [
                {
                  name: "Template",
                  type: "Text",
                  typeCode: 0,
                  value: "INE Mexico",
                  comments: null
                }
              ]
            },
            {
              key: "MrzIsCorrectlyPadded",
              name: "MRZ: Formato Correcto",
              category: "DataFormat",
              categoryCode: 1,
              result: "Ok",
              resultCode: 0,
              output: "100",
              inputFields: []
            },
            {
              key: "DataIntegrity_ft_Date_of_Birth",
              name: "Integridad: Fecha de Nacimiento",
              category: "DataIntegrity",
              categoryCode: 2,
              result: "Ok",
              resultCode: 0,
              output: "100",
              inputFields: []
            },
            {
              key: "Biometrics_FaceMatching",
              name: "Verificación Facial",
              category: "Biometrics",
              categoryCode: 4,
              result: "Ok",
              resultCode: 0,
              output: "98.5",
              inputFields: [
                {
                  name: "LivePortrait",
                  type: "Image",
                  typeCode: 1,
                  value: "base64Binary",
                  comments: null
                }
              ]
            }
          ]
        }
      },
      meta: {
        include: [],
        custom: []
      }
    };
  }
}

// Singleton instance
export const ineValidationService = new IneValidationService();

// Helper function to set API key
export const setIneValidationApiKey = (apiKey: string) => {
  (ineValidationService as any).apiKey = apiKey;
};

export default IneValidationService;