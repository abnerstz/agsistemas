import { z } from 'zod';

export const memberSchema = z.object({
  // Não incluir invitationToken aqui pois virá da URL
  
  // Dados Pessoais
  fullName: z
    .string()
    .min(3, 'Nome deve ter no mínimo 3 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().regex(/^\d{10,11}$/, 'Telefone deve conter 10 ou 11 dígitos'),
  birthDate: z.string().optional().or(z.literal('')),
  cpf: z.string().regex(/^\d{11}$/, 'CPF deve conter 11 dígitos').optional().or(z.literal('')),
  
  // Dados Profissionais
  companyName: z
    .string()
    .min(2, 'Nome da empresa deve ter no mínimo 2 caracteres')
    .max(100, 'Nome da empresa deve ter no máximo 100 caracteres'),
  businessArea: z
    .string()
    .min(3, 'Área de atuação deve ter no mínimo 3 caracteres')
    .max(100, 'Área de atuação deve ter no máximo 100 caracteres'),
  jobTitle: z
    .string()
    .min(2, 'Cargo deve ter no mínimo 2 caracteres')
    .max(100, 'Cargo deve ter no máximo 100 caracteres'),
  companyDescription: z
    .string()
    .min(10, 'Descrição deve ter no mínimo 10 caracteres')
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional()
    .or(z.literal('')),
  website: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().url('Website inválido').optional()
  ),
  
  // Endereço
  address: z.string().optional().or(z.literal('')),
  city: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().min(2, 'Cidade deve ter no mínimo 2 caracteres').max(100).optional()
  ),
  state: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().length(2, 'Estado deve ter 2 caracteres (ex: SP)').optional()
  ),
  zipCode: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().regex(/^\d{8}$/, 'CEP deve conter 8 dígitos').optional()
  ),
  
  // Redes Sociais
  linkedin: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().url('LinkedIn URL inválida').optional()
  ),
  instagram: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().url('Instagram URL inválida').optional()
  ),
  facebook: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().url('Facebook URL inválida').optional()
  ),
  photoUrl: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.string().url('URL da foto inválida').optional()
  ),
});

export type MemberFormData = z.infer<typeof memberSchema>;

