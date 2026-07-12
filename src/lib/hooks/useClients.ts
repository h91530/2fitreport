import { useQuery } from '@tanstack/react-query';

export function useClients() {
    return useQuery({
        queryKey: ['clients'],
        queryFn: async () => {
            const res = await fetch('/api/clients', { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch clients');
            return res.json();
        },
        staleTime: 1000 * 60,
    });
}
