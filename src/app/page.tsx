'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAuthToken, setAuthToken } from '@/lib/auth';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        const init = async () => {
            const authToken = getAuthToken();

            if (authToken) {
                // 이미 로그인된 상태
                router.push('/main/home');
            } else {
                // 자동 로그인 시도
                try {
                    const response = await fetch('/api/auth/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            user_id: 'admin',
                            password: '12345',
                        }),
                    });

                    const data = await response.json();

                    if (response.ok && data.token) {
                        document.cookie = `auth_token=${data.token}; path=/`;
                        setAuthToken(data.token, data.admin);
                        console.log('Auto login successful');
                        router.push('/main/home');
                    } else {
                        console.error('Login failed:', response.status, data);
                        router.push('/login');
                    }
                } catch (error) {
                    console.error('Auto login error:', error);
                    router.push('/login');
                }
            }
        };

        init();
    }, [router]);

    return null;
}
