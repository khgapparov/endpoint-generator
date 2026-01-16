"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestValidator = void 0;
const ajv_1 = __importDefault(require("ajv"));
class RequestValidator {
    ajv;
    constructor() {
        this.ajv = new ajv_1.default({
            allErrors: true,
            coerceTypes: true,
            useDefaults: true,
        });
    }
    convertStructureToSchema(structure) {
        const properties = {};
        const required = [];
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
    convertFieldToSchema(field) {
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
    convertTypeToSchema(type) {
        const primitiveMap = {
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
    validateRequest(data, structure) {
        const schema = this.convertStructureToSchema(structure);
        const validate = this.ajv.compile(schema);
        const valid = validate(data);
        if (!valid) {
            const errors = validate.errors?.map(err => `${err.instancePath} ${err.message}`) || ['Validation failed'];
            return { valid: false, errors };
        }
        return { valid: true };
    }
    validatePathParams(params, structure) {
        // For path parameters, we need to validate each param against the corresponding field
        const errors = [];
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
exports.RequestValidator = RequestValidator;
//# sourceMappingURL=index.js.map