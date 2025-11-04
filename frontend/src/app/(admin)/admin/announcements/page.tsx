'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  announcementsApi,
  Announcement,
  CreateAnnouncementInput,
} from '@/lib/api/announcements';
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
import { Plus, Trash2, Edit, Pin, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AxiosError } from 'axios';

const announcementSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  content: z.string().min(1, 'Conteúdo é obrigatório'),
  authorName: z.string().min(1, 'Nome do autor é obrigatório'),
  isPinned: z.boolean().default(false),
});

type AnnouncementFormData = z.infer<typeof announcementSchema>;

export default function AdminAnnouncementsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [filter, setFilter] = useState<'all' | 'pinned' | 'unpinned'>('all');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<AnnouncementFormData>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      isPinned: false,
    },
  });

  const { data: announcements, isLoading, error } = useQuery({
    queryKey: ['announcements', filter],
    queryFn: () =>
      announcementsApi.getAll({
        pinned: filter === 'pinned' ? true : filter === 'unpinned' ? false : undefined,
      }),
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateAnnouncementInput) => announcementsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      setIsCreateDialogOpen(false);
      reset();
      toast({
        title: 'Anúncio criado! ✅',
        description: 'O anúncio foi criado com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao criar anúncio',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateAnnouncementInput> }) =>
      announcementsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      setEditingAnnouncement(null);
      reset();
      toast({
        title: 'Anúncio atualizado! ✅',
        description: 'O anúncio foi atualizado com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao atualizar anúncio',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => announcementsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast({
        title: 'Anúncio deletado',
        description: 'O anúncio foi deletado com sucesso.',
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast({
        title: 'Erro ao deletar anúncio',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: (id: string) => announcementsApi.togglePin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast({
        title: 'Status atualizado',
        description: 'O status do anúncio foi atualizado.',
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

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (editingAnnouncement) {
      setValue('title', editingAnnouncement.title);
      setValue('content', editingAnnouncement.content);
      setValue('authorName', editingAnnouncement.authorName);
      setValue('isPinned', editingAnnouncement.isPinned);
    }
  }, [editingAnnouncement, setValue]);

  const onSubmit = (data: AnnouncementFormData) => {
    if (editingAnnouncement) {
      updateMutation.mutate({ id: editingAnnouncement.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setIsCreateDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja deletar este anúncio?')) {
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
          <h1 className="text-3xl font-bold">Gerenciar Anúncios</h1>
          <p className="text-muted-foreground">Crie e gerencie anúncios e comunicados</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingAnnouncement(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Anúncio
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>{editingAnnouncement ? 'Editar Anúncio' : 'Novo Anúncio'}</DialogTitle>
              <DialogDescription>
                {editingAnnouncement
                  ? 'Atualize as informações do anúncio'
                  : 'Preencha os dados para criar um novo anúncio'}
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
                <Label htmlFor="content">Conteúdo *</Label>
                <textarea
                  id="content"
                  {...register('content')}
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  rows={6}
                />
                {errors.content && (
                  <p className="text-sm text-destructive">{errors.content.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="authorName">Autor *</Label>
                <Input id="authorName" {...register('authorName')} />
                {errors.authorName && (
                  <p className="text-sm text-destructive">{errors.authorName.message}</p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPinned"
                  {...register('isPinned')}
                  className="h-4 w-4"
                />
                <Label htmlFor="isPinned">Fixar anúncio</Label>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreateDialogOpen(false);
                    setEditingAnnouncement(null);
                    reset();
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
                >
                  {isSubmitting || createMutation.isPending || updateMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {editingAnnouncement ? 'Atualizar' : 'Criar'}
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
          Todos
        </Button>
        <Button
          variant={filter === 'pinned' ? 'default' : 'outline'}
          onClick={() => setFilter('pinned')}
        >
          Fixados
        </Button>
        <Button
          variant={filter === 'unpinned' ? 'default' : 'outline'}
          onClick={() => setFilter('unpinned')}
        >
          Não Fixados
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
            <p className="text-destructive">Erro ao carregar anúncios</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && announcements && announcements.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Nenhum anúncio encontrado</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && announcements && announcements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Anúncios ({announcements.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Autor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Publicado em</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {announcements.map((announcement) => (
                  <TableRow key={announcement.id}>
                    <TableCell className="font-medium">{announcement.title}</TableCell>
                    <TableCell>{announcement.authorName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={announcement.isPinned ? 'default' : 'secondary'}>
                          {announcement.isPinned ? (
                            <>
                              <Pin className="mr-1 h-3 w-3" />
                              Fixado
                            </>
                          ) : (
                            'Normal'
                          )}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(announcement.publishedAt)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => togglePinMutation.mutate(announcement.id)}
                          disabled={togglePinMutation.isPending}
                        >
                          {togglePinMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Pin className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(announcement)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(announcement.id)}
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

