import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useAffiliations() {
    return useQuery({
        queryKey: ['affiliations'],
        queryFn: async () => {
            const res = await fetch('/api/affiliations');
            if (!res.ok) throw new Error('Failed to fetch affiliations');
            return res.json();
        },
        staleTime: 1000 * 60 * 5,
    });
}

export function useAffiliationRepresentative(companyName?: string) {
    return useQuery({
        queryKey: ['affiliationRepresentative', companyName],
        queryFn: async () => {
            const res = await fetch(
                `/api/affiliations/representative?company_name=${encodeURIComponent(companyName || '')}`
            );
            if (!res.ok) throw new Error('Failed to fetch affiliation representative');
            return res.json();
        },
        enabled: !!companyName,
        staleTime: 1000 * 60 * 5,
    });
}

export function useCreateAffiliation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (affiliationData: any) => {
            const res = await fetch('/api/affiliations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(affiliationData),
            });
            if (!res.ok) throw new Error('Failed to create affiliation');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['affiliations'] });
        },
    });
}
