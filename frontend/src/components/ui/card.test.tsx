import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './card';

describe('Card Component', () => {
  it('should render card with header, title, description, and content', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Title</CardTitle>
          <CardDescription>Test Description</CardDescription>
        </CardHeader>
        <CardContent>Test Content</CardContent>
      </Card>
    );

    expect(screen.getByText('Test Title')).toBeDefined();
    expect(screen.getByText('Test Description')).toBeDefined();
    expect(screen.getByText('Test Content')).toBeDefined();
  });

  it('should render card without description', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Only Title</CardTitle>
        </CardHeader>
        <CardContent>Content only</CardContent>
      </Card>
    );

    expect(screen.getByText('Only Title')).toBeDefined();
    expect(screen.getByText('Content only')).toBeDefined();
  });
});

