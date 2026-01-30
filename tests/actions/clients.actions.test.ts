import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ClientsService } from '@/lib/services/clients.service';

// Mock revalidatePath
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

// Mock Supabase client used for tenant resolution
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() =>
              Promise.resolve({
                data: { id: 'tenant-id-123' },
                error: null,
              })
            ),
          })),
        })),
      })),
    })
  ),
  createServiceClient: vi.fn(),
}));

// Mock ClientsService
vi.mock('@/lib/services/clients.service', () => ({
  ClientsService: {
    getAll: vi.fn(),
    getById: vi.fn(),
    getByEmail: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    search: vi.fn(),
    getAllForSelect: vi.fn(),
  },
}));

// Import after mocking
import {
  getClients,
  getClient,
  createClient as createClientAction,
  updateClient,
  deleteClient,
  searchClients,
} from '@/lib/actions/clients.actions';
import { createClient } from '@/lib/supabase/server';

describe('Clients Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset tenant mock to return valid tenant
    vi.mocked(createClient).mockResolvedValue({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() =>
              Promise.resolve({
                data: { id: 'tenant-id-123' },
                error: null,
              })
            ),
          })),
        })),
      })),
    } as never);
  });

  describe('getClients', () => {
    it('should return paginated clients', async () => {
      const mockResult = {
        clients: [{ id: '1', name: 'Test Client' }],
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      };

      vi.mocked(ClientsService.getAll).mockResolvedValue(mockResult as never);

      const result = await getClients('my-tenant', { page: 1 });

      expect(result).toEqual(mockResult);
      expect(ClientsService.getAll).toHaveBeenCalledWith('tenant-id-123', { page: 1 });
    });

    it('should return empty result when tenant not found', async () => {
      // Mock tenant not found
      vi.mocked(createClient).mockResolvedValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn(() =>
                Promise.resolve({
                  data: null,
                  error: { message: 'Not found' },
                })
              ),
            })),
          })),
        })),
      } as never);

      const result = await getClients('nonexistent-tenant');

      expect(result.clients).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('getClient', () => {
    it('should return a client by id', async () => {
      const mockClient = { id: '1', name: 'Test Client', tenant_id: 'tenant-id-123' };
      vi.mocked(ClientsService.getById).mockResolvedValue(mockClient as never);

      const result = await getClient('my-tenant', '1');

      expect(result).toEqual(mockClient);
      expect(ClientsService.getById).toHaveBeenCalledWith('tenant-id-123', '1');
    });

    it('should return null when client not found', async () => {
      vi.mocked(ClientsService.getById).mockResolvedValue(null);

      const result = await getClient('my-tenant', 'nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('createClient', () => {
    it('should create a new client', async () => {
      const input = { name: 'New Client', email: 'new@example.com' };
      const mockClient = { id: '1', ...input, tenant_id: 'tenant-id-123' };

      vi.mocked(ClientsService.getByEmail).mockResolvedValue(null);
      vi.mocked(ClientsService.create).mockResolvedValue(mockClient as never);

      const result = await createClientAction('my-tenant', input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockClient);
      }
    });

    it('should return error when email already exists', async () => {
      const input = { name: 'New Client', email: 'existing@example.com' };
      const existingClient = { id: '2', name: 'Existing', email: 'existing@example.com' };

      vi.mocked(ClientsService.getByEmail).mockResolvedValue(existingClient as never);

      const result = await createClientAction('my-tenant', input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('existe déjà');
      }
    });

    it('should allow creation without email', async () => {
      const input = { name: 'Client Without Email' };
      const mockClient = { id: '1', ...input, email: null, tenant_id: 'tenant-id-123' };

      vi.mocked(ClientsService.create).mockResolvedValue(mockClient as never);

      const result = await createClientAction('my-tenant', input);

      expect(result.success).toBe(true);
      expect(ClientsService.getByEmail).not.toHaveBeenCalled();
    });
  });

  describe('updateClient', () => {
    it('should update a client', async () => {
      const input = { name: 'Updated Name' };
      const mockClient = { id: '1', name: 'Updated Name', tenant_id: 'tenant-id-123' };

      vi.mocked(ClientsService.update).mockResolvedValue(mockClient as never);

      const result = await updateClient('my-tenant', '1', input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockClient);
      }
    });

    it('should return error when email is already used by another client', async () => {
      const input = { email: 'used@example.com' };
      const otherClient = { id: '2', name: 'Other', email: 'used@example.com' };

      vi.mocked(ClientsService.getByEmail).mockResolvedValue(otherClient as never);

      const result = await updateClient('my-tenant', '1', input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain('autre client');
      }
    });

    it('should allow updating own email', async () => {
      const input = { email: 'same@example.com' };
      const sameClient = { id: '1', name: 'Same Client', email: 'same@example.com' };

      vi.mocked(ClientsService.getByEmail).mockResolvedValue(sameClient as never);
      vi.mocked(ClientsService.update).mockResolvedValue(sameClient as never);

      const result = await updateClient('my-tenant', '1', input);

      expect(result.success).toBe(true);
    });
  });

  describe('deleteClient', () => {
    it('should delete a client', async () => {
      vi.mocked(ClientsService.delete).mockResolvedValue(undefined);

      const result = await deleteClient('my-tenant', '1');

      expect(result.success).toBe(true);
      expect(ClientsService.delete).toHaveBeenCalledWith('tenant-id-123', '1');
    });

    it('should return error on deletion failure', async () => {
      vi.mocked(ClientsService.delete).mockRejectedValue(new Error('Delete failed'));

      const result = await deleteClient('my-tenant', '1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Delete failed');
      }
    });
  });

  describe('searchClients', () => {
    it('should search clients', async () => {
      const mockClients = [
        { id: '1', name: 'Test Client', email: 'test@example.com' },
      ];

      vi.mocked(ClientsService.search).mockResolvedValue(mockClients as never);

      const result = await searchClients('my-tenant', 'test');

      expect(result).toEqual(mockClients);
      expect(ClientsService.search).toHaveBeenCalledWith('tenant-id-123', 'test');
    });
  });
});
