import { z } from 'zod';

export const intentionSchema = z.object({
  fullName: z
    .string()
    .min(3, 'Nome deve ter no mínimo 3 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z
    .string()
    .regex(/^\d{10,11}$/, 'Telefone deve conter 10 ou 11 dígitos (apenas números)'),
  businessArea: z
    .string()
    .min(3, 'Área de atuação deve ter no mínimo 3 caracteres')
    .max(100, 'Área de atuação deve ter no máximo 100 caracteres'),
  companyName: z.string().min(2, 'Nome da empresa deve ter no mínimo 2 caracteres').optional().or(z.literal('')),
  description: z
    .string()
    .min(10, 'Descrição deve ter no mínimo 10 caracteres')
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional()
    .or(z.literal('')),
});

export type IntentionFormData = z.infer<typeof intentionSchema>;

