'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  financesApi,
  CreateSubscriptionInput,
  CreatePaymentInput,
  UpdatePaymentStatusInput,
} from '@/lib/api/finances';
import { membersApi } from '@/lib/api/members';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, DollarSign, Loader2, TrendingUp } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AxiosError } from 'axios';

const subscriptionSchema = z.object({
  memberId: z.string().min(1, 'Membro é obrigatório'),
  monthYear: z.string().regex(/^\d{4}-\d{2}$/, 'Formato inválido (YYYY-MM)'),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  dueDate: z.string().min(1, 'Data de vencimento é obrigatória'),
});

const paymentSchema = z.object({
  subscriptionId: z.string().min(1, 'Assinatura é obrigatória'),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  paidAt: z.string().optional(),
  status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'CANCELLED']).default('PENDING'),
  paymentMethod: z.string().optional(),
  transactionId: z.string().optional(),
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;
type PaymentFormData = z.infer<typeof paymentSchema>;

export default function AdminFinancesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'subscriptions' | 'payments' | 'reports'>(
    'subscriptions',
  );
  const [isCreateSubscriptionOpen, setIsCreateSubscriptionOpen] = useState(false);
  const [isCreatePaymentOpen, setIsCreatePaymentOpen] = useState(false);

  const {
    register: registerSubscription,
    handleSubmit: handleSubmitSubscription,
    formState: { errors: subscriptionErrors, isSubmitting: isSubmittingSubscription },
    reset: resetSubscription,
    setValue: setSubscriptionValue,
  } = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
  });

  const {
    register: registerPayment,
    handleSubmit: handleSubmitPayment,
    formState: { errors: paymentErrors, isSubmitting: isSubmittingPayment },
    reset: resetPayment,
    setValue: setPaymentValue,
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      status: 'PENDING',
    },
  });

  const { data: subscriptions, isLoading: subscriptionsLoading } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => financesApi.getAllSubscriptions(),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => financesApi.getAllPayments(),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const { data: report, isLoading: reportLoading } = useQuery({
    queryKey: ['financial-report'],
    queryFn: () => financesApi.getFinancialReport(),
    enabled: isAuthenticated && user?.role === 'ADMIN' && activeTab === 'reports',
  });

  const { data: members } = useQuery({
    queryKey: ['members'],
    queryFn: () => membersApi.getAll(),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: (data: CreateSubscriptionInput) => financesApi.createSubscription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      setIsCreateSubscriptionOpen(false);
      resetSubscription();
      toast({
        title: 'Assinatura criada! ✅',
        description: 'A assinatura foi criada com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao criar assinatura',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: (data: CreatePaymentInput) => financesApi.createPayment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', 'subscriptions'] });
      setIsCreatePaymentOpen(false);
      resetPayment();
      toast({
        title: 'Pagamento criado! ✅',
        description: 'O pagamento foi criado com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao criar pagamento',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const updatePaymentStatusMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePaymentStatusInput }) =>
      financesApi.updatePaymentStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', 'subscriptions'] });
      toast({
        title: 'Status atualizado! ✅',
        description: 'O status do pagamento foi atualizado.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao atualizar status',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const deleteSubscriptionMutation = useMutation({
    mutationFn: (id: string) => financesApi.deleteSubscription(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      toast({
        title: 'Assinatura deletada',
        description: 'A assinatura foi deletada com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao deletar assinatura',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, user, router]);

  const onSubscriptionSubmit = (data: SubscriptionFormData) => {
    createSubscriptionMutation.mutate({
      ...data,
      amount: Number(data.amount),
    });
  };

  const onPaymentSubmit = (data: PaymentFormData) => {
    createPaymentMutation.mutate({
      ...data,
      amount: Number(data.amount),
    });
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      PAID: 'default',
      PENDING: 'secondary',
      OVERDUE: 'destructive',
      CANCELLED: 'outline',
    };
    return variants[status] || 'secondary';
  };

  const getPaymentStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      PAID: 'Pago',
      PENDING: 'Pendente',
      OVERDUE: 'Atrasado',
      CANCELLED: 'Cancelado',
    };
    return labels[status] || status;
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gerenciar Finanças</h1>
        <p className="text-muted-foreground">Gerencie assinaturas, pagamentos e relatórios</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList>
          <TabsTrigger value="subscriptions">Assinaturas</TabsTrigger>
          <TabsTrigger value="payments">Pagamentos</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>

        {/* Assinaturas */}
        <TabsContent value="subscriptions" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Assinaturas</h2>
            <Dialog open={isCreateSubscriptionOpen} onOpenChange={setIsCreateSubscriptionOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Assinatura
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Assinatura</DialogTitle>
                  <DialogDescription>Crie uma nova assinatura mensal</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmitSubscription(onSubscriptionSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="memberId">Membro *</Label>
                    <Select
                      onValueChange={(value) => setSubscriptionValue('memberId', value)}
                    >
                      <SelectTrigger id="memberId">
                        <SelectValue placeholder="Selecione o membro" />
                      </SelectTrigger>
                      <SelectContent>
                        {members?.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.fullName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {subscriptionErrors.memberId && (
                      <p className="text-sm text-destructive">
                        {subscriptionErrors.memberId.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="monthYear">Mês/Ano (YYYY-MM) *</Label>
                    <Input
                      id="monthYear"
                      placeholder="2024-01"
                      {...registerSubscription('monthYear')}
                    />
                    {subscriptionErrors.monthYear && (
                      <p className="text-sm text-destructive">
                        {subscriptionErrors.monthYear.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="amount">Valor (R$) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      {...registerSubscription('amount', { valueAsNumber: true })}
                    />
                    {subscriptionErrors.amount && (
                      <p className="text-sm text-destructive">{subscriptionErrors.amount.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Data de Vencimento *</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      {...registerSubscription('dueDate')}
                    />
                    {subscriptionErrors.dueDate && (
                      <p className="text-sm text-destructive">
                        {subscriptionErrors.dueDate.message}
                      </p>
                    )}
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreateSubscriptionOpen(false);
                        resetSubscription();
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmittingSubscription || createSubscriptionMutation.isPending}
                    >
                      {isSubmittingSubscription || createSubscriptionMutation.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Criar
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {subscriptionsLoading && (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          )}

          {!subscriptionsLoading && subscriptions && subscriptions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Assinaturas ({subscriptions.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Membro</TableHead>
                      <TableHead>Mês/Ano</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions.map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell>
                          {subscription.member?.fullName || 'N/A'}
                        </TableCell>
                        <TableCell>{subscription.monthYear}</TableCell>
                        <TableCell>
                          R$ {subscription.amount.toLocaleString('pt-BR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>{formatDate(subscription.dueDate)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={getPaymentStatusBadge(subscription.payment?.status || 'PENDING')}
                          >
                            {getPaymentStatusLabel(subscription.payment?.status || 'PENDING')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm('Tem certeza que deseja deletar esta assinatura?')) {
                                deleteSubscriptionMutation.mutate(subscription.id);
                              }
                            }}
                            disabled={deleteSubscriptionMutation.isPending}
                          >
                            {deleteSubscriptionMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              'Deletar'
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Pagamentos */}
        <TabsContent value="payments" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Pagamentos</h2>
            <Dialog open={isCreatePaymentOpen} onOpenChange={setIsCreatePaymentOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Pagamento
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Novo Pagamento</DialogTitle>
                  <DialogDescription>Registre um novo pagamento</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmitPayment(onPaymentSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="paymentSubscriptionId">Assinatura *</Label>
                    <Select
                      onValueChange={(value) => setPaymentValue('subscriptionId', value)}
                    >
                      <SelectTrigger id="paymentSubscriptionId">
                        <SelectValue placeholder="Selecione a assinatura" />
                      </SelectTrigger>
                      <SelectContent>
                        {subscriptions?.map((sub) => (
                          <SelectItem key={sub.id} value={sub.id}>
                            {sub.member?.fullName} - {sub.monthYear} - R${' '}
                            {sub.amount.toLocaleString('pt-BR')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {paymentErrors.subscriptionId && (
                      <p className="text-sm text-destructive">
                        {paymentErrors.subscriptionId.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentAmount">Valor (R$) *</Label>
                    <Input
                      id="paymentAmount"
                      type="number"
                      step="0.01"
                      {...registerPayment('amount', { valueAsNumber: true })}
                    />
                    {paymentErrors.amount && (
                      <p className="text-sm text-destructive">{paymentErrors.amount.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paidAt">Data do Pagamento</Label>
                    <Input id="paidAt" type="date" {...registerPayment('paidAt')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentStatus">Status *</Label>
                    <Select
                      onValueChange={(value) =>
                        setPaymentValue('status', value as PaymentFormData['status'])
                      }
                      defaultValue="PENDING"
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pendente</SelectItem>
                        <SelectItem value="PAID">Pago</SelectItem>
                        <SelectItem value="OVERDUE">Atrasado</SelectItem>
                        <SelectItem value="CANCELLED">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Método de Pagamento</Label>
                    <Input id="paymentMethod" {...registerPayment('paymentMethod')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="transactionId">ID da Transação</Label>
                    <Input id="transactionId" {...registerPayment('transactionId')} />
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreatePaymentOpen(false);
                        resetPayment();
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmittingPayment || createPaymentMutation.isPending}
                    >
                      {isSubmittingPayment || createPaymentMutation.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Criar
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {paymentsLoading && (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          )}

          {!paymentsLoading && payments && payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Pagamentos ({payments.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Data do Pagamento</TableHead>
                      <TableHead>Método</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          R$ {payment.amount.toLocaleString('pt-BR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getPaymentStatusBadge(payment.status)}>
                            {getPaymentStatusLabel(payment.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {payment.paidAt ? formatDate(payment.paidAt) : 'Não pago'}
                        </TableCell>
                        <TableCell>{payment.paymentMethod || 'N/A'}</TableCell>
                        <TableCell>
                          <Select
                            value={payment.status}
                            onValueChange={(value) =>
                              updatePaymentStatusMutation.mutate({
                                id: payment.id,
                                data: { status: value as UpdatePaymentStatusInput['status'] },
                              })
                            }
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PENDING">Pendente</SelectItem>
                              <SelectItem value="PAID">Pago</SelectItem>
                              <SelectItem value="OVERDUE">Atrasado</SelectItem>
                              <SelectItem value="CANCELLED">Cancelado</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Relatórios */}
        <TabsContent value="reports" className="space-y-4">
          <h2 className="text-xl font-semibold">Relatório Financeiro</h2>

          {reportLoading && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          )}

          {!reportLoading && report && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Assinaturas</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{report.totalSubscriptions}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Pago</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    R$ {report.totalPaid.toLocaleString('pt-BR')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Pendente</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    R$ {report.totalPending.toLocaleString('pt-BR')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    R$ {report.revenue.toLocaleString('pt-BR')}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

