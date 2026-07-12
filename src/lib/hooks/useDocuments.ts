import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useDocuments(params?: any) {
    return useQuery({
        queryKey: ['documents', params],
        queryFn: async () => {
            const res = await fetch('/api/documents', { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch documents');
            return res.json();
        },
        staleTime: 1000 * 60,
    });
}

export function useDocumentAction() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload: { documentId: number; action: string; reason?: string }) => {
            const res = await fetch(`/api/documents/${payload.documentId}/${payload.action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: payload.reason }),
            });
            if (!res.ok) throw new Error('Failed to update document');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
        },
    });
}

export function useDownloadZip() {
    return useMutation({
        mutationFn: async (payload: {
            documentId: number;
            files: Array<{ name: string; path: string; size: number }>;
            companyName: string;
        }) => {
            const res = await fetch('/api/download/zip', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    documentId: payload.documentId,
                    files: payload.files,
                    companyName: payload.companyName,
                }),
            });
            if (!res.ok) {
                const errorData = await res.json();
                const errorMsg = errorData.message ? `${errorData.error} - ${errorData.message}` : (errorData.error || 'Failed to download');
                throw new Error(errorMsg);
            }
            return res.blob();
        },
    });
}
