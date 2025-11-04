import { describe, it, expect } from 'vitest';
import { intentionSchema } from './intention.schema';

describe('IntentionSchema', () => {
  it('should validate correct data', () => {
    const validData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '11987654321',
      businessArea: 'Technology',
    };

    const result = intentionSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject invalid email', () => {
    const invalidData = {
      fullName: 'John Doe',
      email: 'invalid-email',
      phone: '11987654321',
      businessArea: 'Technology',
    };

    const result = intentionSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Email inválido');
    }
  });

  it('should reject short name', () => {
    const invalidData = {
      fullName: 'Jo',
      email: 'john@example.com',
      phone: '11987654321',
      businessArea: 'Technology',
    };

    const result = intentionSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid phone', () => {
    const invalidData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '123',
      businessArea: 'Technology',
    };

    const result = intentionSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Telefone');
    }
  });

  it('should accept optional fields', () => {
    const validData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '11987654321',
      businessArea: 'Technology',
      companyName: 'ACME Corp',
      description: 'I want to join because...',
    };

    const result = intentionSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

