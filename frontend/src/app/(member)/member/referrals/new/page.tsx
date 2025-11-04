'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { referralsApi } from '@/lib/api/referrals';
import { membersApi } from '@/lib/api/members';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import type { AxiosError } from 'axios';

const referralSchema = z.object({
  toMemberId: z.string().min(1, 'Selecione um membro'),
  clientName: z.string().min(3, 'Nome do cliente deve ter no mínimo 3 caracteres'),
  clientContact: z.string().optional(),
  businessDescription: z.string().min(10, 'Descrição deve ter no mínimo 10 caracteres'),
  estimatedValue: z.number().min(0).optional(),
});

type ReferralFormData = z.infer<typeof referralSchema>;

export default function NewReferralPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { memberId, isAuthenticated } = useAuth();

  const { data: members } = useQuery({
    queryKey: ['members'],
    queryFn: () => membersApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: referralsApi.create,
    onSuccess: () => {
      toast({
        title: 'Indicação criada!',
        description: 'Sua indicação foi enviada com sucesso',
      });
      router.push('/member/referrals');
    },
    onError: (error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      toast({
        title: 'Erro ao criar indicação',
        description: axiosError.response?.data?.message || 'Erro ao criar indicação',
        variant: 'destructive',
      });
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReferralFormData>({
    resolver: zodResolver(referralSchema),
  });

  const onSubmit = (data: ReferralFormData) => {
    if (!memberId) {
      toast({
        title: 'Erro',
        description: 'Você precisa estar autenticado como membro para criar indicações',
        variant: 'destructive',
      });
      router.push('/login');
      return;
    }

    createMutation.mutate({
      fromMemberId: memberId,
      toMemberId: data.toMemberId,
      clientName: data.clientName,
      clientContact: data.clientContact,
      businessDescription: data.businessDescription,
      estimatedValue: data.estimatedValue,
    });
  };

  if (!isAuthenticated || !memberId) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Você precisa estar autenticado como membro</p>
            <Button onClick={() => router.push('/login')} className="mt-4">
              Fazer Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Nova Indicação</CardTitle>
          <CardDescription>Indique um cliente para outro membro do grupo</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="toMemberId">Membro Destinatário</Label>
              <select
                id="toMemberId"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register('toMemberId')}
              >
                <option value="">Selecione um membro</option>
                {members?.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.fullName} - {member.companyName}
                  </option>
                ))}
              </select>
              {errors.toMemberId && (
                <p className="text-sm text-red-500">{errors.toMemberId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientName">Nome do Cliente</Label>
              <Input id="clientName" {...register('clientName')} />
              {errors.clientName && (
                <p className="text-sm text-red-500">{errors.clientName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientContact">Contato do Cliente (opcional)</Label>
              <Input id="clientContact" type="email" {...register('clientContact')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessDescription">Descrição do Negócio</Label>
              <textarea
                id="businessDescription"
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register('businessDescription')}
              />
              {errors.businessDescription && (
                <p className="text-sm text-red-500">{errors.businessDescription.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimatedValue">Valor Estimado (opcional)</Label>
              <Input
                id="estimatedValue"
                type="number"
                step="0.01"
                {...register('estimatedValue', { valueAsNumber: true })}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  'Criar Indicação'
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

