import { faker } from '@faker-js/faker';
import { SmithyStructure, SmithyField } from '../types/smithy';

export class MockDataGenerator {
  private static typeMappings: Record<string, () => any> = {
    'String': () => faker.lorem.words(3),
    'Integer': () => faker.number.int({ min: 1, max: 1000 }),
    'Long': () => faker.number.int({ min: 1000, max: 1000000 }), // Use regular number for JSON compatibility
    'Double': () => faker.number.float({ min: 0, max: 100, precision: 0.01 }),
    'Boolean': () => faker.datatype.boolean(),
    'Timestamp': () => faker.date.recent().toISOString(),
    'Document': () => ({ data: faker.lorem.sentence(), metadata: { createdAt: new Date().toISOString() } }),
  };

  static generateForStructure(structure: SmithyStructure): Record<string, any> {
    const result: Record<string, any> = {};

    for (const field of structure.fields) {
      result[field.name] = this.generateForField(field);
    }

    return result;
  }

  static generateForField(field: SmithyField): any {
    const type = field.type;

    // Handle lists
    if (type.endsWith('List')) {
      const itemType = type.replace('List', '').toLowerCase();
      return Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => {
        // Simplified list item generation
        if (itemType === 'string') return faker.lorem.word();
        if (itemType === 'integer') return faker.number.int();
        return faker.lorem.word();
      });
    }

    // Handle maps
    if (type.endsWith('Map')) {
      return {
        [faker.lorem.word()]: faker.lorem.word(),
        [faker.lorem.word()]: faker.lorem.word(),
      };
    }

    // Handle known types
    for (const [key, generator] of Object.entries(this.typeMappings)) {
      if (type.includes(key)) {
        return generator();
      }
    }

    // Default to string
    return faker.lorem.words(2);
  }

  static generateMockResponse(outputStructureName: string, structures: SmithyStructure[]): Record<string, any> {
    const structure = structures.find(s => s.name === outputStructureName);
    if (!structure) {
      throw new Error(`Structure ${outputStructureName} not found`);
    }

    return this.generateForStructure(structure);
  }

  static generateMockOperationResponse(operationName: string, outputStructureName: string, structures: SmithyStructure[]): Record<string, any> {
    const response = this.generateMockResponse(outputStructureName, structures);
    
    // Wrap in operation-specific response if needed
    return {
      [operationName.toLowerCase() + 'Result']: response,
      success: true,
      timestamp: new Date().toISOString(),
    };
  }
}
