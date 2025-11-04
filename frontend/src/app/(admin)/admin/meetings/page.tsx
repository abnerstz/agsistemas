'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingsApi, Meeting, CreateMeetingInput } from '@/lib/api/meetings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit, Calendar, MapPin, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AxiosError } from 'axios';

const meetingSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  description: z.string().optional(),
  date: z.string().min(1, 'Data é obrigatória'),
  location: z.string().optional(),
  isVirtual: z.boolean().default(false),
  meetingUrl: z.string().optional(),
});

type MeetingFormData = z.infer<typeof meetingSchema>;

export default function AdminMeetingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<MeetingFormData>({
    resolver: zodResolver(meetingSchema),
    defaultValues: {
      isVirtual: false,
    },
  });

  const isVirtual = watch('isVirtual');

  const { data: meetings, isLoading, error } = useQuery({
    queryKey: ['meetings', filter],
    queryFn: () =>
      meetingsApi.getAll({
        upcoming: filter === 'upcoming' ? true : undefined,
        past: filter === 'past' ? true : undefined,
      }),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateMeetingInput) => meetingsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      setIsCreateDialogOpen(false);
      reset();
      toast({
        title: 'Reunião criada! ✅',
        description: 'A reunião foi criada com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao criar reunião',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateMeetingInput> }) =>
      meetingsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      setEditingMeeting(null);
      reset();
      toast({
        title: 'Reunião atualizada! ✅',
        description: 'A reunião foi atualizada com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao atualizar reunião',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => meetingsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      toast({
        title: 'Reunião deletada',
        description: 'A reunião foi deletada com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao deletar reunião',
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

  useEffect(() => {
    if (editingMeeting) {
      setValue('title', editingMeeting.title);
      setValue('description', editingMeeting.description || '');
      setValue('date', editingMeeting.date.split('T')[0]);
      setValue('location', editingMeeting.location || '');
      setValue('isVirtual', editingMeeting.isVirtual);
      setValue('meetingUrl', editingMeeting.meetingUrl || '');
    }
  }, [editingMeeting, setValue]);

  const onSubmit = (data: MeetingFormData) => {
    if (editingMeeting) {
      updateMutation.mutate({ id: editingMeeting.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setIsCreateDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja deletar esta reunião?')) {
      deleteMutation.mutate(id);
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gerenciar Reuniões</h1>
          <p className="text-muted-foreground">Crie e gerencie reuniões do grupo</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingMeeting(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Reunião
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{editingMeeting ? 'Editar Reunião' : 'Nova Reunião'}</DialogTitle>
              <DialogDescription>
                {editingMeeting
                  ? 'Atualize as informações da reunião'
                  : 'Preencha os dados para criar uma nova reunião'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input id="title" {...register('title')} />
                {errors.title && (
                  <p className="text-sm text-destructive">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Input id="description" {...register('description')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Data e Hora *</Label>
                <Input id="date" type="datetime-local" {...register('date')} />
                {errors.date && (
                  <p className="text-sm text-destructive">{errors.date.message}</p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isVirtual"
                  {...register('isVirtual')}
                  className="h-4 w-4"
                />
                <Label htmlFor="isVirtual">Reunião virtual</Label>
              </div>

              {isVirtual ? (
                <div className="space-y-2">
                  <Label htmlFor="meetingUrl">URL da Reunião</Label>
                  <Input id="meetingUrl" {...register('meetingUrl')} placeholder="https://..." />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="location">Localização</Label>
                  <Input id="location" {...register('location')} />
                </div>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreateDialogOpen(false);
                    setEditingMeeting(null);
                    reset();
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}>
                  {isSubmitting || createMutation.isPending || updateMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {editingMeeting ? 'Atualizar' : 'Criar'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          Todas
        </Button>
        <Button
          variant={filter === 'upcoming' ? 'default' : 'outline'}
          onClick={() => setFilter('upcoming')}
        >
          Futuras
        </Button>
        <Button
          variant={filter === 'past' ? 'default' : 'outline'}
          onClick={() => setFilter('past')}
        >
          Passadas
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      )}

      {error && (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-destructive">Erro ao carregar reuniões</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && meetings && meetings.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Nenhuma reunião encontrada</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && meetings && meetings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Reuniões ({meetings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Localização</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Presenças</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {meetings.map((meeting) => (
                  <TableRow key={meeting.id}>
                    <TableCell className="font-medium">{meeting.title}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {formatDate(meeting.date)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {meeting.isVirtual ? (
                        <span className="text-muted-foreground">Virtual</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {meeting.location || 'Não especificado'}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={meeting.isVirtual ? 'default' : 'secondary'}>
                        {meeting.isVirtual ? 'Virtual' : 'Presencial'}
                      </Badge>
                    </TableCell>
                    <TableCell>{meeting.attendances?.length || 0}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(meeting)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(meeting.id)}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

