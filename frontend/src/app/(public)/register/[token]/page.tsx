'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { memberSchema, type MemberFormData } from '@/lib/schemas/member.schema';
import { membersApi } from '@/lib/api/members';
import { invitationsApi } from '@/lib/api/invitations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function RegisterPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const token = params.token as string;
  const [currentStep, setCurrentStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);

  const { data: invitation, isLoading: validatingToken, error: tokenError } = useQuery({
    queryKey: ['validate-token', token],
    queryFn: () => invitationsApi.validateToken(token),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      fullName: invitation?.intention.fullName || '',
      email: invitation?.email || '',
    },
    mode: 'onBlur', // Validar ao perder o foco
  });

  const mutation = useMutation({
    mutationFn: (data: MemberFormData) =>
      membersApi.create({
        invitationToken: token,
        ...data,
      }),
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: 'Cadastro realizado com sucesso! 🎉',
        description: 'Bem-vindo ao grupo!',
      });
    },
    onError: (error: unknown) => {
      let errorMessage = 'Ocorreu um erro inesperado';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null) {
        const axiosError = error as { response?: { data?: { message?: string; errors?: string[] } } };
        if (axiosError.response?.data) {
          const data = axiosError.response.data;
          if (data.errors && Array.isArray(data.errors)) {
            errorMessage = data.errors.join(', ');
          } else if (data.message) {
            errorMessage = data.message;
          }
        }
      }
      
      toast({
        title: 'Erro ao cadastrar',
        description: errorMessage,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: MemberFormData) => {
    // Limpar campos vazios antes de enviar
    const cleanedData: MemberFormData = {
      ...data,
      // Remover campos opcionais vazios
      birthDate: data.birthDate || undefined,
      cpf: data.cpf || undefined,
      companyDescription: data.companyDescription || undefined,
      website: data.website || undefined,
      address: data.address || undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      zipCode: data.zipCode || undefined,
      linkedin: data.linkedin || undefined,
      instagram: data.instagram || undefined,
      facebook: data.facebook || undefined,
      photoUrl: data.photoUrl || undefined,
    };
    
    mutation.mutate(cleanedData);
  };

  if (validatingToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">❌</span>
            </div>
            <CardTitle className="text-2xl">Convite Inválido</CardTitle>
            <CardDescription>
              Este convite expirou, já foi utilizado ou não existe.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/')} variant="outline" className="w-full">
              Voltar para Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Bem-vindo ao Grupo! 🎉</CardTitle>
            <CardDescription>
              Seu cadastro foi realizado com sucesso. Em breve você receberá um email com mais informações.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/')} className="w-full">
              Ir para Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderStepIndicator = () => (
    <div className="flex justify-center items-center space-x-2 mb-8">
      {[1, 2, 3].map((step) => (
        <div key={step} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === currentStep
                ? 'bg-primary text-primary-foreground'
                : step < currentStep
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-600'
            }`}
          >
            {step}
          </div>
          {step < 3 && <div className="w-12 h-0.5 bg-gray-300" />}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-3xl">Cadastro de Membro</CardTitle>
          <CardDescription>
            Olá, {invitation?.intention.fullName}! Complete seu cadastro abaixo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepIndicator()}

          <form 
            onSubmit={handleSubmit(
              onSubmit,
              (errors) => {
                // Log de erros de validação para debug
                console.log('Erros de validação:', errors);
                toast({
                  title: 'Erro de validação',
                  description: 'Por favor, verifique os campos obrigatórios e tente novamente.',
                  variant: 'destructive',
                });
              }
            )} 
            className="space-y-6"
          >
            {/* Step 1: Dados Pessoais */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Dados Pessoais</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nome Completo *</Label>
                  <Input id="fullName" {...register('fullName')} />
                  {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" {...register('email')} />
                  {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone *</Label>
                  <Input id="phone" {...register('phone')} maxLength={11} />
                  {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Data de Nascimento</Label>
                    <Input id="birthDate" type="date" {...register('birthDate')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cpf">CPF</Label>
                    <Input id="cpf" {...register('cpf')} maxLength={11} placeholder="Apenas números" />
                  </div>
                </div>

                <Button type="button" onClick={() => setCurrentStep(2)} className="w-full">
                  Próximo: Dados Profissionais
                </Button>
              </div>
            )}

            {/* Step 2: Dados Profissionais */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Dados Profissionais</h3>

                <div className="space-y-2">
                  <Label htmlFor="companyName">Nome da Empresa *</Label>
                  <Input id="companyName" {...register('companyName')} />
                  {errors.companyName && <p className="text-sm text-destructive">{errors.companyName.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessArea">Área de Atuação *</Label>
                  <Input id="businessArea" {...register('businessArea')} />
                  {errors.businessArea && <p className="text-sm text-destructive">{errors.businessArea.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jobTitle">Cargo *</Label>
                  <Input id="jobTitle" {...register('jobTitle')} />
                  {errors.jobTitle && <p className="text-sm text-destructive">{errors.jobTitle.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" type="url" {...register('website')} placeholder="https://..." />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyDescription">Descrição da Empresa</Label>
                  <textarea
                    id="companyDescription"
                    {...register('companyDescription')}
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setCurrentStep(1)} className="flex-1">
                    Voltar
                  </Button>
                  <Button type="button" onClick={() => setCurrentStep(3)} className="flex-1">
                    Próximo: Redes Sociais
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Redes Sociais e Finalização */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Redes Sociais (Opcional)</h3>

                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn</Label>
                  <Input id="linkedin" type="url" {...register('linkedin')} placeholder="https://linkedin.com/in/..." />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input id="instagram" type="url" {...register('instagram')} placeholder="https://instagram.com/..." />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input id="facebook" type="url" {...register('facebook')} placeholder="https://facebook.com/..." />
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setCurrentStep(2)} className="flex-1">
                    Voltar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={mutation.isPending || isSubmitting} 
                    className="flex-1"
                  >
                    {mutation.isPending || isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Cadastrando...
                      </>
                    ) : (
                      'Finalizar Cadastro'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

