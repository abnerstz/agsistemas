'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { intentionsApi } from '@/lib/api/intentions';
import { invitationsApi } from '@/lib/api/invitations';
import { IntentionStatus } from '@/types/intention';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Check, X, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function AdminIntentionsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState<IntentionStatus | 'ALL'>('ALL');

  const { data, isLoading, error } = useQuery({
    queryKey: ['intentions', filter === 'ALL' ? undefined : filter],
    queryFn: () =>
      intentionsApi.getAll({
        status: filter === 'ALL' ? undefined : filter,
      }),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const approveMutation = useMutation({
    mutationFn: async (intentionId: string) => {
      await intentionsApi.updateStatus(intentionId, {
        status: IntentionStatus.APPROVED,
      });
      return await invitationsApi.create({ intentionId });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['intentions'] });
      const link = `${window.location.origin}/register/${data.token}`;
      
      navigator.clipboard.writeText(link);
      
      toast({
        title: 'Intenção aprovada! ✅',
        description: (
          <div>
            <p>Link de cadastro copiado para área de transferência:</p>
            <code className="text-xs bg-muted p-2 rounded mt-2 block break-all">{link}</code>
          </div>
        ),
      });
    },
    onError: () => {
      toast({
        title: 'Erro ao aprovar intenção',
        description: 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (intentionId: string) =>
      intentionsApi.updateStatus(intentionId, {
        status: IntentionStatus.REJECTED,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intentions'] });
      toast({
        title: 'Intenção recusada',
        description: 'A intenção foi marcada como recusada.',
      });
    },
    onError: () => {
      toast({
        title: 'Erro ao recusar intenção',
        variant: 'destructive',
      });
    },
  });

  useEffect(() => {
    // Verificar se é admin autenticado
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, user, router]);

  const getStatusBadge = (status: IntentionStatus) => {
    const variants = {
      [IntentionStatus.PENDING]: 'warning',
      [IntentionStatus.APPROVED]: 'success',
      [IntentionStatus.REJECTED]: 'destructive',
    };

    const labels = {
      [IntentionStatus.PENDING]: 'Pendente',
      [IntentionStatus.APPROVED]: 'Aprovada',
      [IntentionStatus.REJECTED]: 'Recusada',
    };

    return (
      <Badge variant={variants[status] as 'warning' | 'success' | 'destructive'}>
        {labels[status]}
      </Badge>
    );
  };

  if (authLoading) {
    return (
      <div className="container mx-auto p-6">
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground mb-4">
              Você precisa estar autenticado como administrador para acessar esta página
            </p>
            <Button onClick={() => router.push('/login')}>Fazer Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Erro de Autenticação</CardTitle>
            <CardDescription>
              Verifique se o Admin Secret está correto.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {
                localStorage.removeItem('adminSecret');
                window.location.reload();
              }}
            >
              Tentar Novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Gerenciar Intenções</CardTitle>
            <CardDescription>
              Aprovar ou recusar intenções de participação no grupo
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex gap-2 mb-6">
              <Button
                variant={filter === 'ALL' ? 'default' : 'outline'}
                onClick={() => setFilter('ALL')}
                size="sm"
              >
                Todas
              </Button>
              <Button
                variant={filter === IntentionStatus.PENDING ? 'default' : 'outline'}
                onClick={() => setFilter(IntentionStatus.PENDING)}
                size="sm"
              >
                Pendentes
              </Button>
              <Button
                variant={filter === IntentionStatus.APPROVED ? 'default' : 'outline'}
                onClick={() => setFilter(IntentionStatus.APPROVED)}
                size="sm"
              >
                Aprovadas
              </Button>
              <Button
                variant={filter === IntentionStatus.REJECTED ? 'default' : 'outline'}
                onClick={() => setFilter(IntentionStatus.REJECTED)}
                size="sm"
              >
                Recusadas
              </Button>
            </div>

            {/* Table */}
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Área de Atuação</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        Nenhuma intenção encontrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    data?.data.map((intention) => (
                      <TableRow key={intention.id}>
                        <TableCell className="font-medium">{intention.fullName}</TableCell>
                        <TableCell>{intention.email}</TableCell>
                        <TableCell>{intention.businessArea}</TableCell>
                        <TableCell>{formatDate(intention.createdAt)}</TableCell>
                        <TableCell>{getStatusBadge(intention.status)}</TableCell>
                        <TableCell className="text-right">
                          {intention.status === IntentionStatus.PENDING && (
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => approveMutation.mutate(intention.id)}
                                disabled={approveMutation.isPending}
                              >
                                {approveMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    <Check className="h-4 w-4 mr-1" />
                                    Aprovar
                                  </>
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => rejectMutation.mutate(intention.id)}
                                disabled={rejectMutation.isPending}
                              >
                                {rejectMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    <X className="h-4 w-4 mr-1" />
                                    Recusar
                                  </>
                                )}
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}

            {/* Pagination */}
            {data && data.meta.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-4">
                <p className="text-sm text-muted-foreground">
                  Página {data.meta.page} de {data.meta.totalPages} (Total: {data.meta.total})
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

