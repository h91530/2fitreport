import { useMutation } from '@tanstack/react-query';

export function useGetSignedUrl() {
    return useMutation({
        mutationFn: async (fileName: string) => {
            const res = await fetch('/api/upload/signed-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName }),
            });
            if (!res.ok) throw new Error('Failed to get signed URL');
            return res.json();
        },
    });
}

export function useUploadFile() {
    return useMutation({
        mutationFn: async (payload: { signedUrl: string; file: File }) => {
            const res = await fetch(payload.signedUrl, {
                method: 'PUT',
                body: payload.file,
                headers: { 'Content-Type': payload.file.type },
            });
            if (!res.ok) throw new Error('Failed to upload file');
            return res.json();
        },
    });
}

export function useGetFileView() {
    return useMutation({
        mutationFn: async (fileName: string) => {
            const res = await fetch('/api/file/view', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName }),
            });
            if (!res.ok) throw new Error('Failed to get file view');
            return res.json();
        },
    });
}
