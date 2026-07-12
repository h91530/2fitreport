import { useMutation } from '@tanstack/react-query';
import { setAuthToken } from '@/lib/auth';

interface LoginRequest {
    user_id: string;
    password: string;
}

interface LoginResponse {
    token: string;
    admin: any;
    message?: string;
}

export function useLogin() {
    return useMutation({
        mutationFn: async (credentials: LoginRequest) => {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });
            const data: LoginResponse = await response.json();
            if (!response.ok) {
                throw new Error(data.message || '로그인 실패');
            }
            return data;
        },
        onSuccess: (data) => {
            document.cookie = `auth_token=${data.token}; path=/`;
            setAuthToken(data.token, data.admin);
        },
    });
}
