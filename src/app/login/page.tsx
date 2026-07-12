'use client';

import React, { FormEvent, useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Modal from '@/components/Modal/Modal';
import { getAuthToken } from '@/lib/auth';
import { useLogin } from '@/lib/hooks/useLogin';
import styles from './page.module.css';

interface ModalState {
    isOpen: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
}

function LoginPage() {
    const router = useRouter();
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [rememberUserId, setRememberUserId] = useState(false);
    const [modal, setModal] = useState<ModalState>({
        isOpen: false,
        message: '',
        type: 'info',
    });

    const { mutate: login, isPending } = useLogin();

    useEffect(() => {
        const authToken = getAuthToken();
        if (authToken) {
            router.push('/main/home');
            return;
        }

        // 자동 로그인 (admin/12345)
        login(
            { user_id: 'admin', password: '12345' },
            {
                onSuccess: () => {
                    router.push('/main/home');
                },
                onError: (error) => {
                    console.error('Auto login error:', error);
                },
            }
        );

        const savedUserId = localStorage.getItem('saved_user_id');
        if (savedUserId) {
            setUserId(savedUserId);
            setRememberUserId(true);
        }
    }, [router, login]);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        login(
            { user_id: userId, password },
            {
                onSuccess: () => {
                    if (rememberUserId) {
                        localStorage.setItem('saved_user_id', userId);
                    } else {
                        localStorage.removeItem('saved_user_id');
                    }
                    router.push('/main/home');
                },
                onError: (error) => {
                    setModal({
                        isOpen: true,
                        message: error.message || '아이디 또는 비밀번호가 올바르지 않습니다.',
                        type: 'error',
                    });
                },
            }
        );
    };

    const closeModal = () => {
        setModal({ ...modal, isOpen: false });
    };

    return (
        <div className={styles.container}>
            <div className={styles.logoWrapper}>
                <Image src="/logo.png" alt="로고" fill className={styles.logo} priority />
            </div>
            <form className={styles.form} onSubmit={handleSubmit}>
                <input
                    className={styles.input}
                    type="text"
                    placeholder="아이디"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    disabled={isPending}
                    autoFocus
                />
                <input
                    className={styles.input}
                    type="password"
                    placeholder="비밀번호"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isPending}
                />
                <div className={styles.rememberWrapper}>
                    <input
                        className={styles.checkbox}
                        type="checkbox"
                        id="rememberUserId"
                        checked={rememberUserId}
                        onChange={(e) => setRememberUserId(e.target.checked)}
                        disabled={isPending}
                    />
                    <label htmlFor="rememberUserId" className={styles.checkboxLabel}>
                        아이디 저장
                    </label>
                </div>
                <button className={styles.button} type="submit" disabled={isPending}>
                    {isPending ? '로그인 중...' : '로그인'}
                </button>
                <div className={styles.signupLinkWrapper}>
                    <button 
                        type="button" 
                        onClick={() => router.push('/signup')} 
                        className={styles.signupLinkButton}
                        disabled={isPending}
                    >
                        계정이 없으신가요? 회원가입 신청
                    </button>
                </div>
            </form>

            <Modal
                isOpen={modal.isOpen}
                message={modal.message}
                type={modal.type}
                onClose={closeModal}
                showConfirmButton={false}
            />
        </div>
    );
}

export default React.memo(LoginPage);
