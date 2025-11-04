'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { intentionSchema, type IntentionFormData } from '@/lib/schemas/intention.schema';
import { intentionsApi } from '@/lib/api/intentions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

export default function IntentionPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IntentionFormData>({
    resolver: zodResolver(intentionSchema),
  });

  const mutation = useMutation({
    mutationFn: intentionsApi.create,
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: 'Intenção enviada com sucesso! ✅',
        description: 'Entraremos em contato em breve.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao enviar intenção',
        description: error instanceof Error ? error.message : 'Ocorreu um erro inesperado',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: IntentionFormData) => {
    mutation.mutate(data);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">✅</span>
            </div>
            <CardTitle className="text-2xl">Intenção Enviada!</CardTitle>
            <CardDescription>
              Obrigado por seu interesse. Analisaremos sua intenção e entraremos em contato em breve.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/')} className="w-full">
              Voltar para Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-3xl">Intenção de Participação</CardTitle>
          <CardDescription>
            Preencha o formulário abaixo para manifestar seu interesse em participar do nosso grupo de networking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Nome Completo */}
            <div className="space-y-2">
              <Label htmlFor="fullName">Nome Completo *</Label>
              <Input
                id="fullName"
                {...register('fullName')}
                placeholder="João da Silva"
              />
              {errors.fullName && (
                <p className="text-sm text-destructive">{errors.fullName.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="joao@exemplo.com"
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            {/* Telefone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone *</Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="11987654321"
                maxLength={11}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Apenas números (DDD + número)
              </p>
            </div>

            {/* Área de Atuação */}
            <div className="space-y-2">
              <Label htmlFor="businessArea">Área de Atuação *</Label>
              <Input
                id="businessArea"
                {...register('businessArea')}
                placeholder="Ex: Tecnologia, Consultoria, Saúde..."
              />
              {errors.businessArea && (
                <p className="text-sm text-destructive">{errors.businessArea.message}</p>
              )}
            </div>

            {/* Nome da Empresa */}
            <div className="space-y-2">
              <Label htmlFor="companyName">Nome da Empresa</Label>
              <Input
                id="companyName"
                {...register('companyName')}
                placeholder="Sua Empresa Ltda"
              />
              {errors.companyName && (
                <p className="text-sm text-destructive">{errors.companyName.message}</p>
              )}
            </div>

            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description">Por que deseja participar?</Label>
              <textarea
                id="description"
                {...register('description')}
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Conte-nos um pouco sobre suas motivações e expectativas..."
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                'Enviar Intenção'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

