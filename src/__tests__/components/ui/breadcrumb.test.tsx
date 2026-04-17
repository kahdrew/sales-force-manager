import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Breadcrumb } from '@/components/ui/breadcrumb';

describe('Breadcrumb', () => {
  it('renders all items', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Accounts', href: '/accounts' },
          { label: 'Acme Corp' },
        ]}
      />
    );

    expect(screen.getByText('Home')).toBeDefined();
    expect(screen.getByText('Accounts')).toBeDefined();
    expect(screen.getByText('Acme Corp')).toBeDefined();
  });

  it('renders links for non-last items with href', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Accounts', href: '/accounts' },
          { label: 'Acme Corp' },
        ]}
      />
    );

    const accountsLink = screen.getByText('Accounts');
    expect(accountsLink.tagName).toBe('A');
    expect(accountsLink.getAttribute('href')).toBe('/accounts');
  });

  it('renders last item as text, not a link', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Accounts', href: '/accounts' },
          { label: 'Current Page' },
        ]}
      />
    );

    const current = screen.getByText('Current Page');
    expect(current.tagName).toBe('SPAN');
    expect(current.getAttribute('aria-current')).toBe('page');
  });

  it('renders separator chevrons between items', () => {
    const { container } = render(
      <Breadcrumb
        items={[
          { label: 'A', href: '/a' },
          { label: 'B', href: '/b' },
          { label: 'C' },
        ]}
      />
    );

    // Should have 2 separators for 3 items
    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBe(2);
  });

  it('renders single item without separators', () => {
    const { container } = render(
      <Breadcrumb items={[{ label: 'Only Item' }]} />
    );

    expect(screen.getByText('Only Item')).toBeDefined();
    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBe(0);
  });

  it('has correct aria-label', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Current' },
        ]}
      />
    );

    const nav = screen.getByRole('navigation');
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
  });
});
