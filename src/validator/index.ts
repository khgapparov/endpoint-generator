import Ajv from 'ajv';
import { SmithyStructure, SmithyField } from '../types/smithy';

export class RequestValidator {
  private ajv: Ajv;

  constructor() {
    this.ajv = new Ajv({
      allErrors: true,
      coerceTypes: true,
      useDefaults: true,
    });
  }

  convertStructureToSchema(structure: SmithyStructure): any {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    for (const field of structure.fields) {
      properties[field.name] = this.convertFieldToSchema(field);
      if (field.required) {
        required.push(field.name);
      }
    }

    return {
      type: 'object',
      properties,
      required,
      additionalProperties: false,
    };
  }

  private convertFieldToSchema(field: SmithyField): any {
    const type = field.type;

    // Handle primitive types
    if (type === 'String') {
      return { type: 'string' };
    }
    if (type === 'Integer' || type === 'Long') {
      return { type: 'integer' };
    }
    if (type === 'Double') {
      return { type: 'number' };
    }
    if (type === 'Boolean') {
      return { type: 'boolean' };
    }
    if (type === 'Timestamp') {
      return { type: 'string', format: 'date-time' };
    }
    if (type === 'Document') {
      return { type: 'object' };
    }

    // Handle lists
    if (type.endsWith('List')) {
      const itemType = type.replace('List', '');
      return {
        type: 'array',
        items: this.convertTypeToSchema(itemType),
      };
    }

    // Handle maps
    if (type.endsWith('Map')) {
      return {
        type: 'object',
        additionalProperties: { type: 'string' },
      };
    }

    // Default to string for unknown types
    return { type: 'string' };
  }

  private convertTypeToSchema(type: string): any {
    const primitiveMap: Record<string, any> = {
      'String': { type: 'string' },
      'Integer': { type: 'integer' },
      'Long': { type: 'integer' },
      'Double': { type: 'number' },
      'Boolean': { type: 'boolean' },
      'Timestamp': { type: 'string', format: 'date-time' },
      'Document': { type: 'object' },
    };

    return primitiveMap[type] || { type: 'string' };
  }

  validateRequest(data: any, structure: SmithyStructure): { valid: boolean; errors?: string[] } {
    const schema = this.convertStructureToSchema(structure);
    const validate = this.ajv.compile(schema);
    const valid = validate(data);

    if (!valid) {
      const errors = validate.errors?.map(err => 
        `${err.instancePath} ${err.message}`
      ) || ['Validation failed'];
      return { valid: false, errors };
    }

    return { valid: true };
  }

  validatePathParams(params: Record<string, string>, structure: SmithyStructure): { valid: boolean; errors?: string[] } {
    // For path parameters, we need to validate each param against the corresponding field
    const errors: string[] = [];
    
    for (const [paramName, paramValue] of Object.entries(params)) {
      const field = structure.fields.find(f => f.name === paramName);
      if (!field) {
        errors.push(`Unexpected path parameter: ${paramName}`);
        continue;
      }

      // Basic type validation
      if (field.type === 'Integer' || field.type === 'Long') {
        if (!/^\d+$/.test(paramValue)) {
          errors.push(`Path parameter ${paramName} must be an integer`);
        }
      }
      // Add more type validations as needed
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }
}
