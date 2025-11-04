'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users2, Calendar, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

export default function MemberDashboardPage() {
  const { memberId, isAuthenticated } = useAuth();
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['member-metrics', memberId, period],
    queryFn: () => {
      if (!memberId) throw new Error('Member ID required');
      return dashboardApi.getMemberMetrics(memberId, period);
    },
    enabled: !!memberId && isAuthenticated,
  });

  // Se não tem memberId mas está autenticado, mostrar mensagem apropriada
  if (!memberId && isAuthenticated) {
    return (
      <div className="container mx-auto p-4 md:p-6">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground mb-4">
              Sua conta ainda não está associada a um perfil de membro. 
              <br />
              <span className="text-sm">
                Para completar seu cadastro, você precisa receber um convite ou aguardar a aprovação do administrador.
              </span>
            </p>
            <Button onClick={() => window.location.href = '/'} variant="outline">
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !metrics) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Meu Dashboard</h1>
          <p className="text-muted-foreground">Suas métricas e desempenho</p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as '7d' | '30d' | '90d' | '1y')}
          className="px-3 py-2 border rounded-md"
        >
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
          <option value="90d">Últimos 90 dias</option>
          <option value="1y">Último ano</option>
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Indicações */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Indicações</CardTitle>
            <Users2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.referrals.sent}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.referrals.received} recebidas, taxa de conversão:{' '}
              {metrics.referrals.conversionRate.toFixed(1)}%
            </p>
            <p className="text-sm font-semibold mt-2">
              Valor total: R$ {metrics.referrals.totalValue.toLocaleString('pt-BR')}
            </p>
          </CardContent>
        </Card>

        {/* Reuniões */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reuniões</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.meetings.attended}</div>
            <p className="text-xs text-muted-foreground">
              Taxa de presença: {metrics.meetings.attendanceRate.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        {/* Reuniões 1-a-1 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reuniões 1-a-1</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.oneOnOnes.completed}</div>
            <p className="text-xs text-muted-foreground">Reuniões completadas no período</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

