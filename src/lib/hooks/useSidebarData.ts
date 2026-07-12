import { useQuery } from '@tanstack/react-query';
import { getAdminData } from '@/lib/auth';

export function useCurrentUserInfo() {
    return useQuery({
        queryKey: ['currentUserInfo'],
        queryFn: async () => {
            const data = getAdminData();
            if (data) return data;

            const res = await fetch('/api/auth/me');
            if (!res.ok) throw new Error('Failed to fetch user info');
            return res.json();
        },
        staleTime: 1000 * 60 * 5, // 5분
    });
}

export function useUnreadNotificationCount() {
    const { data: adminData } = useCurrentUserInfo();

    return useQuery({
        queryKey: ['unreadNotificationCount', adminData?.id],
        queryFn: async () => {
            if (!adminData) return 0;
            const userIdParam = adminData.id || adminData.user_id;

            const res = await fetch(`/api/notifications?userId=${userIdParam}`, { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch notifications');
            const data = await res.json();
            return data.filter((n: any) => !n.is_read).length;
        },
        enabled: !!adminData,
        staleTime: 1000 * 60, // 1분
    });
}

export function usePendingApprovalCount() {
    const { data: adminData } = useCurrentUserInfo();

    return useQuery({
        queryKey: ['pendingApprovalCount'],
        queryFn: async () => {
            const res = await fetch('/api/users?status=pending', { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch pending approvals');
            const data = await res.json();
            return data.length || 0;
        },
        enabled: adminData?.position?.level === 1 || adminData?.position?.level === 2,
        staleTime: 1000 * 60, // 1분
    });
}

export function useApprovalRequestCount() {
    const { data: adminData } = useCurrentUserInfo();

    return useQuery({
        queryKey: ['approvalRequestCount'],
        queryFn: async () => {
            const res = await fetch('/api/documents/approval-request-count', { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch approval request count');
            const data = await res.json();
            return data.count || 0;
        },
        enabled: adminData?.position?.level === 1,
        staleTime: 1000 * 60, // 1분
    });
}

export function useSupervisorInfo(supervisorId: number | undefined) {
    return useQuery({
        queryKey: ['supervisorInfo', supervisorId],
        queryFn: async () => {
            const res = await fetch('/api/users');
            if (!res.ok) throw new Error('Failed to fetch users');
            const users = await res.json();
            const supervisor = users.find((user: any) => user.id === supervisorId);
            return supervisor ? {
                name: supervisor.name,
                user_id: supervisor.user_id
            } : null;
        },
        enabled: !!supervisorId,
        staleTime: 1000 * 60 * 5, // 5분
    });
}
