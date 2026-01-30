import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Supabase before importing the service
const mockSupabaseClient = {
  from: vi.fn(),
};

vi.mock('@/lib/supabase/server', () => ({
  createServiceClient: vi.fn(() => Promise.resolve(mockSupabaseClient)),
}));

// Import after mocking
import { ClientsService } from '@/lib/services/clients.service';

describe('ClientsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getById', () => {
    it('should return client when found', async () => {
      const mockClient = {
        id: '1',
        name: 'Test Client',
        email: 'test@example.com',
        tenant_id: 'tenant-1',
      };

      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: mockClient,
                error: null,
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.getById('tenant-1', '1');

      expect(result).toEqual(mockClient);
    });

    it('should return null when not found', async () => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { code: 'PGRST116', message: 'No rows' },
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.getById('tenant-1', 'nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('getByEmail', () => {
    it('should return client when found by email', async () => {
      const mockClient = {
        id: '1',
        name: 'Test Client',
        email: 'test@example.com',
        tenant_id: 'tenant-1',
      };

      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: mockClient,
                error: null,
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.getByEmail('tenant-1', 'test@example.com');

      expect(result).toEqual(mockClient);
    });

    it('should return null when email not found', async () => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { code: 'PGRST116', message: 'No rows' },
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.getByEmail('tenant-1', 'notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new client', async () => {
      const input = { name: 'New Client', email: 'new@example.com' };
      const mockCreatedClient = {
        id: '1',
        tenant_id: 'tenant-1',
        ...input,
        created_at: new Date().toISOString(),
      };

      mockSupabaseClient.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: mockCreatedClient,
              error: null,
            }),
          }),
        }),
      });

      const result = await ClientsService.create('tenant-1', input);

      expect(result).toEqual(mockCreatedClient);
    });

    it('should throw error on creation failure', async () => {
      mockSupabaseClient.from.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Insert failed' },
            }),
          }),
        }),
      });

      await expect(
        ClientsService.create('tenant-1', { name: 'Test' })
      ).rejects.toThrow('Insert failed');
    });
  });

  describe('update', () => {
    it('should update a client', async () => {
      const mockUpdatedClient = {
        id: '1',
        tenant_id: 'tenant-1',
        name: 'Updated Name',
        email: 'test@example.com',
      };

      mockSupabaseClient.from.mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: mockUpdatedClient,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.update('tenant-1', '1', { name: 'Updated Name' });

      expect(result).toEqual(mockUpdatedClient);
    });

    it('should throw error on update failure', async () => {
      mockSupabaseClient.from.mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: 'Update failed' },
                }),
              }),
            }),
          }),
        }),
      });

      await expect(
        ClientsService.update('tenant-1', '1', { name: 'Test' })
      ).rejects.toThrow('Update failed');
    });
  });

  describe('delete', () => {
    it('should delete a client and related appointments', async () => {
      // Mock both delete calls (appointments first, then client)
      mockSupabaseClient.from.mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        }),
      });

      await expect(ClientsService.delete('tenant-1', '1')).resolves.not.toThrow();
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('appointments');
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
    });

    it('should throw error on delete failure', async () => {
      mockSupabaseClient.from.mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: { message: 'Delete failed' } }),
          }),
        }),
      });

      await expect(ClientsService.delete('tenant-1', '1')).rejects.toThrow('Delete failed');
    });
  });

  describe('search', () => {
    it('should return empty array for short query', async () => {
      const result = await ClientsService.search('tenant-1', 'a');
      expect(result).toEqual([]);
    });

    it('should return empty array for empty query', async () => {
      const result = await ClientsService.search('tenant-1', '');
      expect(result).toEqual([]);
    });

    it('should search clients', async () => {
      const mockClients = [{ id: '1', name: 'Test', email: 'test@test.com' }];

      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            or: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({
                  data: mockClients,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.search('tenant-1', 'test');

      expect(result).toEqual(mockClients);
    });

    it('should return empty array on search error', async () => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            or: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: 'Search error' },
                }),
              }),
            }),
          }),
        }),
      });

      const result = await ClientsService.search('tenant-1', 'test');

      expect(result).toEqual([]);
    });
  });

  describe('getAllForSelect', () => {
    it('should return clients for select', async () => {
      const mockClients = [
        { id: '1', name: 'Client 1', email: 'c1@test.com' },
        { id: '2', name: 'Client 2', email: 'c2@test.com' },
      ];

      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: mockClients,
              error: null,
            }),
          }),
        }),
      });

      const result = await ClientsService.getAllForSelect('tenant-1');

      expect(result).toEqual(mockClients);
    });

    it('should return empty array on error', async () => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Error' },
            }),
          }),
        }),
      });

      const result = await ClientsService.getAllForSelect('tenant-1');

      expect(result).toEqual([]);
    });
  });

  describe('getClientStats', () => {
    it('should return appointment count', async () => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({
              count: 5,
              error: null,
            }),
          }),
        }),
      });

      const result = await ClientsService.getClientStats('tenant-1', 'client-1');

      expect(result.appointments_count).toBe(5);
    });

    it('should return 0 on error', async () => {
      mockSupabaseClient.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({
              count: null,
              error: { message: 'Error' },
            }),
          }),
        }),
      });

      const result = await ClientsService.getClientStats('tenant-1', 'client-1');

      expect(result.appointments_count).toBe(0);
    });
  });
});
