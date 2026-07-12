import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useNotifications(userId?: string | number) {
    return useQuery({
        queryKey: ['notifications', userId],
        queryFn: async () => {
            const url = userId ? `/api/notifications?userId=${userId}` : '/api/notifications';
            const res = await fetch(url, { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch notifications');
            return res.json();
        },
        enabled: !!userId,
        staleTime: 1000 * 60,
    });
}

export function useNotification(notificationId?: string | number) {
    return useQuery({
        queryKey: ['notification', notificationId],
        queryFn: async () => {
            const res = await fetch(`/api/notifications/${notificationId}`);
            if (!res.ok) throw new Error('Failed to fetch notification');
            return res.json();
        },
        enabled: !!notificationId,
        staleTime: 1000 * 60 * 5,
    });
}

export function useCreateNotification() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (notificationData: any) => {
            const res = await fetch('/api/notifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(notificationData),
            });
            if (!res.ok) throw new Error('Failed to create notification');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useDeleteNotification() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (notificationId: string | number) => {
            const res = await fetch(`/api/notifications/${notificationId}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Failed to delete notification');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

export function useMarkNotificationAsRead() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (notificationId: string | number) => {
            const res = await fetch(`/api/notifications/${notificationId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_read: true }),
            });
            if (!res.ok) throw new Error('Failed to mark notification as read');
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}
