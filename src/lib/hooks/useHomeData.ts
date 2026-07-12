import { useQuery } from '@tanstack/react-query';

export function useHomeData() {
    return useQuery({
        queryKey: ['homeData'],
        queryFn: async () => {
            const response = await fetch('/api/home', { credentials: 'include' });
            if (!response.ok) throw new Error('Failed to fetch home data');
            return response.json();
        },
        staleTime: 1000 * 60, // 1분
    });
}
