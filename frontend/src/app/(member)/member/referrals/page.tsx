'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { referralsApi } from '@/lib/api/referrals';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users2, Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { ReferralStatus } from '@/types/referral';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import type { AxiosError } from 'axios';

export default function ReferralsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { memberId, isAuthenticated } = useAuth();
  const [statusFilter] = useState<ReferralStatus | undefined>();

  const { data: sent, isLoading: loadingSent } = useQuery({
    queryKey: ['referrals-sent', memberId, statusFilter],
    queryFn: () => {
      if (!memberId) throw new Error('Member ID required');
      return referralsApi.getSent(memberId, statusFilter);
    },
    enabled: !!memberId && isAuthenticated,
  });

  const { data: received, isLoading: loadingReceived } = useQuery({
    queryKey: ['referrals-received', memberId, statusFilter],
    queryFn: () => {
      if (!memberId) throw new Error('Member ID required');
      return referralsApi.getReceived(memberId, statusFilter);
    },
    enabled: !!memberId && isAuthenticated,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, closedValue }: { id: string; status: ReferralStatus; closedValue?: number }) =>
      referralsApi.updateStatus(id, { status, closedValue }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] });
      toast({
        title: 'Status atualizado',
        description: 'Status da indicação foi atualizado com sucesso',
      });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      toast({
        title: 'Erro',
        description: axiosError.response?.data?.message || 'Erro ao atualizar status',
        variant: 'destructive',
      });
    },
  });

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

  const getStatusBadge = (status: ReferralStatus) => {
    const variants = {
      PENDING: 'default',
      IN_PROGRESS: 'default',
      CLOSED_WON: 'default',
      CLOSED_LOST: 'destructive',
    } as const;

    const labels = {
      PENDING: 'Pendente',
      IN_PROGRESS: 'Em Progresso',
      CLOSED_WON: 'Fechado',
      CLOSED_LOST: 'Perdido',
    };

    return (
      <Badge variant={variants[status] || 'default'}>{labels[status] || status}</Badge>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Indicações</h1>
          <p className="text-muted-foreground">Gerencie suas indicações de negócios</p>
        </div>
        <Link href="/member/referrals/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Indicação
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="sent" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sent">Enviadas ({sent?.length || 0})</TabsTrigger>
          <TabsTrigger value="received">Recebidas ({received?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="sent" className="space-y-4">
          {loadingSent ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : sent && sent.length > 0 ? (
            sent.map((referral) => (
              <Card key={referral.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{referral.clientName}</CardTitle>
                      <CardDescription className="mt-1">
                        Para: {referral.toMember?.fullName || 'N/A'}
                      </CardDescription>
                    </div>
                    {getStatusBadge(referral.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">{referral.businessDescription}</p>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {referral.estimatedValue && (
                        <span>Valor estimado: R$ {referral.estimatedValue.toLocaleString('pt-BR')}</span>
                      )}
                      {referral.closedValue && (
                        <span className="ml-4">
                          Valor fechado: R$ {referral.closedValue.toLocaleString('pt-BR')}
                        </span>
                      )}
                    </div>
                    {referral.status === 'PENDING' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateStatusMutation.mutate({ id: referral.id, status: ReferralStatus.IN_PROGRESS })
                        }
                        disabled={updateStatusMutation.isPending}
                      >
                        {updateStatusMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Marcar em Progresso'
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Users2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Nenhuma indicação enviada</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="received" className="space-y-4">
          {loadingReceived ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : received && received.length > 0 ? (
            received.map((referral) => (
              <Card key={referral.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{referral.clientName}</CardTitle>
                      <CardDescription className="mt-1">
                        De: {referral.fromMember?.fullName || 'N/A'}
                      </CardDescription>
                    </div>
                    {getStatusBadge(referral.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">{referral.businessDescription}</p>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {referral.estimatedValue && (
                        <span>Valor estimado: R$ {referral.estimatedValue.toLocaleString('pt-BR')}</span>
                      )}
                    </div>
                    {referral.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateStatusMutation.mutate({ id: referral.id, status: ReferralStatus.IN_PROGRESS })
                          }
                          disabled={updateStatusMutation.isPending}
                        >
                          Aceitar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            updateStatusMutation.mutate({ id: referral.id, status: ReferralStatus.CLOSED_LOST })
                          }
                          disabled={updateStatusMutation.isPending}
                        >
                          Recusar
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Users2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Nenhuma indicação recebida</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

