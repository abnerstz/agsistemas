'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold mb-2">
            Plataforma de Networking
          </CardTitle>
          <CardDescription className="text-lg">
            Conectando profissionais e gerando oportunidades de negócio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isAuthenticated && user && (
            <div className="text-center p-4 bg-primary/10 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Bem-vindo, {user.email}!</p>
              <div className="flex gap-2 justify-center">
                {user.role === 'ADMIN' ? (
                  <Link href="/admin/dashboard">
                    <Button size="sm">Dashboard Admin</Button>
                  </Link>
                ) : (
                  <Link href="/member/dashboard">
                    <Button size="sm">Meu Dashboard</Button>
                  </Link>
                )}
                <Link href="/member/profile">
                  <Button variant="outline" size="sm">
                    Meu Perfil
                  </Button>
                </Link>
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <CardTitle className="text-xl">Quero Participar</CardTitle>
                <CardDescription>
                  Manifeste sua intenção de fazer parte do nosso grupo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/intention">
                  <Button className="w-full" size="lg">
                    Enviar Intenção
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {isAuthenticated ? (
              <Card className="border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <CardTitle className="text-xl">
                    {user?.role === 'ADMIN' ? 'Área Admin' : 'Área do Membro'}
                  </CardTitle>
                  <CardDescription>
                    {user?.role === 'ADMIN'
                      ? 'Gerenciar intenções e membros do grupo'
                      : 'Acesse seu dashboard e funcionalidades'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={user?.role === 'ADMIN' ? '/admin/dashboard' : '/member/dashboard'}>
                    <Button variant="outline" className="w-full" size="lg">
                      Acessar Dashboard
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <CardTitle className="text-xl">Já tem uma conta?</CardTitle>
                  <CardDescription>Faça login para acessar sua área</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/login">
                    <Button className="w-full" size="lg">
                      Fazer Login
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="text-center text-sm text-muted-foreground pt-6 border-t">
            <p>
              Sistema desenvolvido com NestJS, Prisma, Next.js e Tailwind CSS
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

