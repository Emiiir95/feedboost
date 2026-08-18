import { PublicBlogpostGetAll200BlogpostsItem } from '@packages/sdk/src';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { BlogpostTable } from './BlogpostTable';

import { server } from '@/test/msw-server';
import { renderWithProviders, screen, userEvent, waitFor } from '@/test/test-utils';

/**
 * Creates a mock blogpost with default values.
 * Override any field by passing partial data.
 */
const createBlogpostMock = (
  overrides: Partial<PublicBlogpostGetAll200BlogpostsItem> = {}
): PublicBlogpostGetAll200BlogpostsItem => ({
  id: '1',
  title: 'Test Blog Post',
  slug: 'test-post',
  status: 'ACTIVE',
  lang: 'fr',
  tags: [],
  content: 'Test content',
  extract: 'Test extract',
  imageUrl: null,
  videoUrl: null,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-15',
  ...overrides,
});

// Mock BlogpostStatusForm
vi.mock('../forms/BlogpostStatusForm', () => ({
  BlogpostStatusForm: () => <div data-testid="blogpost-status-form">Status Form</div>,
}));

describe('BlogpostTable', () => {
  it('should render blogposts from API', async () => {
    server.use(
      http.get('/api/public/blogpost', () => {
        return HttpResponse.json({
          blogposts: [
            createBlogpostMock({ id: '1', title: 'First Blog Post', slug: 'first' }),
            createBlogpostMock({
              id: '2',
              title: 'Second Blog Post',
              slug: 'second',
              status: 'DRAFT',
              lang: 'tr',
              updatedAt: '2024-01-20',
            }),
          ],
        });
      })
    );

    renderWithProviders(<BlogpostTable onEditClick={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('First Blog Post')).toBeInTheDocument();
    });
    expect(screen.getByText('Second Blog Post')).toBeInTheDocument();
  });

  it('should call onEditClick when edit button is clicked', async () => {
    const onEditClick = vi.fn();
    server.use(
      http.get('/api/public/blogpost', () => {
        return HttpResponse.json({
          blogposts: [
            createBlogpostMock({ id: '1', title: 'First Blog Post', slug: 'first' }),
            createBlogpostMock({
              id: '2',
              title: 'Second Blog Post',
              slug: 'second',
              status: 'DRAFT',
              lang: 'tr',
              updatedAt: '2024-01-20',
            }),
          ],
        });
      })
    );

    renderWithProviders(<BlogpostTable onEditClick={onEditClick} />);

    await waitFor(() => {
      expect(screen.getByText('First Blog Post')).toBeInTheDocument();
    });

    // Find action buttons in table rows
    const allButtons = screen.getAllByRole('button');
    const actionButtons = allButtons.filter(btn => btn.closest('td'));
    await userEvent.setup().click(actionButtons[0]);

    expect(onEditClick).toHaveBeenCalledTimes(1);
    // Table sorted by updatedAt DESC → Second Blog Post first
    expect(onEditClick).toHaveBeenCalledWith(expect.objectContaining({ id: '2', title: 'Second Blog Post' }));
  });

  it('should display image when imageUrl is provided', async () => {
    server.use(
      http.get('/api/public/blogpost', () => {
        return HttpResponse.json({
          blogposts: [
            createBlogpostMock({ title: 'Blog With Image', slug: 'img', imageUrl: 'https://example.com/image.jpg' }),
          ],
        });
      })
    );

    renderWithProviders(<BlogpostTable onEditClick={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Blog With Image')).toBeInTheDocument();
    });

    const images = screen.getAllByRole('img');
    expect(images[0]).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  it('should display "--" when imageUrl is null', async () => {
    server.use(
      http.get('/api/public/blogpost', () => {
        return HttpResponse.json({
          blogposts: [createBlogpostMock({ title: 'Blog Without Image', slug: 'no-img', imageUrl: null })],
        });
      })
    );

    renderWithProviders(<BlogpostTable onEditClick={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Blog Without Image')).toBeInTheDocument();
    });
    expect(screen.getByText('--')).toBeInTheDocument();
  });

  it('should handle API error gracefully', async () => {
    server.use(
      http.get('/api/public/blogpost', () => {
        return HttpResponse.json({ message: 'Server error' }, { status: 500 });
      })
    );

    renderWithProviders(<BlogpostTable onEditClick={vi.fn()} />);

    await waitFor(() => {
      expect(screen.queryByText('First Blog Post')).not.toBeInTheDocument();
    });
  });

  it('should render with different domain', async () => {
    server.use(
      http.get('/api/public/blogpost', () => {
        return HttpResponse.json({
          blogposts: [
            createBlogpostMock({
              id: '3',
              title: 'ISRA Blog Post',
              slug: 'isra-post',
              tags: ['travel'],
            }),
          ],
        });
      })
    );

    renderWithProviders(<BlogpostTable onEditClick={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('ISRA Blog Post')).toBeInTheDocument();
    });
  });
});
