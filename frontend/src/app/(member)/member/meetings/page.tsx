'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingsApi } from '@/lib/api/meetings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, MapPin, Video, Users, CheckCircle2, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { AxiosError } from 'axios';

export default function MeetingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { memberId, isAuthenticated } = useAuth();

  const { data: meetings, isLoading } = useQuery({
    queryKey: ['meetings', 'upcoming'],
    queryFn: () => meetingsApi.getAll({ upcoming: true }),
  });

  const checkInMutation = useMutation({
    mutationFn: (meetingId: string) => {
      if (!memberId) throw new Error('Member ID required');
      return meetingsApi.checkIn({
        meetingId,
        memberId,
        isPresent: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      toast({
        title: 'Check-in realizado!',
        description: 'Sua presença foi registrada com sucesso',
      });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      toast({
        title: 'Erro ao fazer check-in',
        description: axiosError.response?.data?.message || 'Erro ao registrar presença',
        variant: 'destructive',
      });
    },
  });

  const isCheckedIn = (meetingId: string) => {
    const meeting = meetings?.find((m) => m.id === meetingId);
    return meeting?.attendances?.some((a) => a.memberId === memberId && a.isPresent);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Você precisa estar autenticado</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-4">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reuniões</h1>
        <p className="text-muted-foreground">Próximas reuniões do grupo</p>
      </div>

      {meetings && meetings.length > 0 ? (
        <div className="grid gap-4">
          {meetings.map((meeting) => (
            <Card key={meeting.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{meeting.title}</CardTitle>
                    {meeting.description && (
                      <CardDescription className="mt-2">{meeting.description}</CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{formatDate(meeting.date)}</span>
                  </div>

                  {meeting.isVirtual ? (
                    <div className="flex items-center gap-2 text-sm">
                      <Video className="h-4 w-4 text-muted-foreground" />
                      <span>Reunião Virtual</span>
                      {meeting.meetingUrl && (
                        <a
                          href={meeting.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          Acessar link
                        </a>
                      )}
                    </div>
                  ) : (
                    meeting.location && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{meeting.location}</span>
                      </div>
                    )
                  )}

                  {meeting.attendances && meeting.attendances.length > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{meeting.attendances.length} participantes confirmados</span>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    {isCheckedIn(meeting.id) ? (
                      <Badge variant="default" className="gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Presença Confirmada
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => checkInMutation.mutate(meeting.id)}
                        disabled={checkInMutation.isPending || !memberId}
                      >
                        {checkInMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Registrando...
                          </>
                        ) : (
                          'Fazer Check-in'
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Nenhuma reunião agendada</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

