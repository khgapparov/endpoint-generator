"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockDataGenerator = void 0;
const faker_1 = require("@faker-js/faker");
class MockDataGenerator {
    static typeMappings = {
        'String': () => faker_1.faker.lorem.words(3),
        'Integer': () => faker_1.faker.number.int({ min: 1, max: 1000 }),
        'Long': () => faker_1.faker.number.int({ min: 1000, max: 1000000 }), // Use regular number for JSON compatibility
        'Double': () => faker_1.faker.number.float({ min: 0, max: 100, precision: 0.01 }),
        'Boolean': () => faker_1.faker.datatype.boolean(),
        'Timestamp': () => faker_1.faker.date.recent().toISOString(),
        'Document': () => ({ data: faker_1.faker.lorem.sentence(), metadata: { createdAt: new Date().toISOString() } }),
    };
    static generateForStructure(structure) {
        const result = {};
        for (const field of structure.fields) {
            result[field.name] = this.generateForField(field);
        }
        return result;
    }
    static generateForField(field) {
        const type = field.type;
        // Handle lists
        if (type.endsWith('List')) {
            const itemType = type.replace('List', '').toLowerCase();
            return Array.from({ length: faker_1.faker.number.int({ min: 1, max: 5 }) }, () => {
                // Simplified list item generation
                if (itemType === 'string')
                    return faker_1.faker.lorem.word();
                if (itemType === 'integer')
                    return faker_1.faker.number.int();
                return faker_1.faker.lorem.word();
            });
        }
        // Handle maps
        if (type.endsWith('Map')) {
            return {
                [faker_1.faker.lorem.word()]: faker_1.faker.lorem.word(),
                [faker_1.faker.lorem.word()]: faker_1.faker.lorem.word(),
            };
        }
        // Handle known types
        for (const [key, generator] of Object.entries(this.typeMappings)) {
            if (type.includes(key)) {
                return generator();
            }
        }
        // Default to string
        return faker_1.faker.lorem.words(2);
    }
    static generateMockResponse(outputStructureName, structures) {
        const structure = structures.find(s => s.name === outputStructureName);
        if (!structure) {
            throw new Error(`Structure ${outputStructureName} not found`);
        }
        return this.generateForStructure(structure);
    }
    static generateMockOperationResponse(operationName, outputStructureName, structures) {
        const response = this.generateMockResponse(outputStructureName, structures);
        // Wrap in operation-specific response if needed
        return {
            [operationName.toLowerCase() + 'Result']: response,
            success: true,
            timestamp: new Date().toISOString(),
        };
    }
}
exports.MockDataGenerator = MockDataGenerator;
//# sourceMappingURL=index.js.map