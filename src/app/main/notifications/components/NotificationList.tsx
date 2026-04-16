'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import styles from '../notifications.module.css';
import NotificationItem, { Notification } from './NotificationItem';
import Pagination from '@/app/components/Pagination/Pagination';
import Spinner from '@/app/components/Spinner/Spinner';
import ConfirmModal from '@/app/components/Modal/ConfirmModal';
import { FiInbox } from 'react-icons/fi';
import { getAdminData } from '@/lib/auth';

type SortColumn = 'type' | 'title' | 'sender_name' | 'created_at' | 'is_read';
type SortOrder = 'asc' | 'desc';

export default function NotificationList() {
    const router = useRouter();
    const [typeTab, setTypeTab] = useState<'all' | 'global' | 'personal'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [unreadOnly, setUnreadOnly] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortColumn, setSortColumn] = useState<SortColumn>('created_at');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [selectedNotifications, setSelectedNotifications] = useState<Set<number>>(new Set());
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMessage, setModalMessage] = useState('');
    const [pendingAction, setPendingAction] = useState<'delete-all' | 'delete-selected' | null>(null);
    const [successModalOpen, setSuccessModalOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const adminData = getAdminData();
                if (!adminData) {
                    setLoading(false);
                    return;
                }

                const userIdParam = adminData.id ? adminData.id : adminData.user_id;

                const res = await fetch(`/api/notifications?userId=${userIdParam}`);
                if (res.ok) {
                    const data = await res.json();
                    setNotifications(data);
                }
            } catch (error) {
                console.error('알림 조회 실패:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, []);

    // 안 읽은 개수 계산
    const unreadCounts = {
        all: notifications.filter(n => !n.is_read).length,
        global: notifications.filter(n => n.type === 'global' && !n.is_read).length,
        personal: notifications.filter(n => n.type === 'personal' && !n.is_read).length
    };

    const handleSort = (column: SortColumn) => {
        if (sortColumn === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortColumn(column);
            setSortOrder('asc');
        }
    };

    const getSortIcon = (column: SortColumn) => {
        const isActive = sortColumn === column;
        return (
            <span className={styles.sortIcon}>
                <span className={isActive && sortOrder === 'asc' ? styles.active : ''}>↑</span>
                <span className={isActive && sortOrder === 'desc' ? styles.active : ''}>↓</span>
            </span>
        );
    };

    const getFilteredAndSortedNotifications = () => {
        const filtered = notifications.filter(notif => {
            const matchesTab = typeTab === 'all' || notif.type === typeTab;
            const matchesSearch = notif.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 notif.content.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesUnread = unreadOnly ? !notif.is_read : true;

            return matchesTab && matchesSearch && matchesUnread;
        });

        const sorted = [...filtered].sort((a, b) => {
            let aValue: any;
            let bValue: any;

            switch (sortColumn) {
                case 'type':
                    aValue = a.type;
                    bValue = b.type;
                    break;
                case 'title':
                    aValue = a.title.toLowerCase();
                    bValue = b.title.toLowerCase();
                    break;
                case 'sender_name':
                    aValue = a.sender?.name || '';
                    bValue = b.sender?.name || '';
                    break;
                case 'created_at':
                    aValue = new Date(a.created_at).getTime();
                    bValue = new Date(b.created_at).getTime();
                    break;
                case 'is_read':
                    aValue = a.is_read ? 1 : 0;
                    bValue = b.is_read ? 1 : 0;
                    break;
                default:
                    aValue = '';
                    bValue = '';
            }

            if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return sorted;
    };

    const filteredNotifications = getFilteredAndSortedNotifications();

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentNotifications = filteredNotifications.slice(indexOfFirstItem, indexOfLastItem);

    const handleNotificationClick = (id: number) => {
        router.push(`/main/notifications/${id}`);
    };

    const handleSelectNotification = (id: number, selected: boolean) => {
        const newSelected = new Set(selectedNotifications);
        if (selected) {
            newSelected.add(id);
        } else {
            newSelected.delete(id);
        }
        setSelectedNotifications(newSelected);
    };

    const handleSelectAll = (selected: boolean) => {
        if (selected) {
            const allIds = new Set(filteredNotifications.map(n => n.id));
            setSelectedNotifications(allIds);
        } else {
            setSelectedNotifications(new Set());
        }
    };

    const handleDeleteSelected = () => {
        if (selectedNotifications.size === 0) {
            setModalMessage('삭제할 항목을 선택해주세요.');
            setModalOpen(true);
            return;
        }

        setModalMessage(`${selectedNotifications.size}개의 알림을 삭제하시겠습니까?`);
        setPendingAction('delete-selected');
        setModalOpen(true);
    };

    const handleDeleteAll = () => {
        setModalMessage(`모든 알림(${filteredNotifications.length}개)을 삭제하시겠습니까?`);
        setPendingAction('delete-all');
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        setModalOpen(false);
        const adminData = getAdminData();
        const userId = adminData?.id ? adminData.id : adminData?.user_id;

        if (pendingAction === 'delete-selected') {
            try {
                const deleteCount = selectedNotifications.size;
                const deletePromises = Array.from(selectedNotifications).map(id =>
                    fetch(`/api/notifications/${id}?userId=${userId}`, { method: 'DELETE' })
                );

                const results = await Promise.all(deletePromises);

                if (results.every(res => res.ok)) {
                    setNotifications(notifications.filter(n => !selectedNotifications.has(n.id)));
                    setSelectedNotifications(new Set());
                    setCurrentPage(1);
                    setSuccessMessage(`${deleteCount}건의 알림이 삭제되었습니다.`);
                    setSuccessModalOpen(true);
                } else {
                    setModalMessage('일부 알림 삭제에 실패했습니다.');
                    setPendingAction(null);
                    setModalOpen(true);
                }
            } catch (error) {
                console.error('알림 선택 삭제 실패:', error);
                setModalMessage('알림 삭제 중 오류가 발생했습니다.');
                setPendingAction(null);
                setModalOpen(true);
            }
        } else if (pendingAction === 'delete-all') {
            try {
                const deleteCount = filteredNotifications.length;
                const deletePromises = filteredNotifications.map(n =>
                    fetch(`/api/notifications/${n.id}?userId=${userId}`, { method: 'DELETE' })
                );

                const results = await Promise.all(deletePromises);

                if (results.every(res => res.ok)) {
                    setNotifications(notifications.filter(n => !filteredNotifications.map(fn => fn.id).includes(n.id)));
                    setSelectedNotifications(new Set());
                    setCurrentPage(1);
                    setSuccessMessage(`${deleteCount}건의 알림이 삭제되었습니다.`);
                    setSuccessModalOpen(true);
                } else {
                    setModalMessage('일부 알림 삭제에 실패했습니다.');
                    setPendingAction(null);
                    setModalOpen(true);
                }
            } catch (error) {
                console.error('알림 전체 삭제 실패:', error);
                setModalMessage('알림 삭제 중 오류가 발생했습니다.');
                setPendingAction(null);
                setModalOpen(true);
            }
        }

        setPendingAction(null);
    };

    if (loading) {
        return <Spinner fullScreen />;
    }

    return (
        <>
            <ConfirmModal
                isOpen={modalOpen}
                message={modalMessage}
                onConfirm={pendingAction ? confirmDelete : () => setModalOpen(false)}
                onCancel={() => {
                    setModalOpen(false);
                    setPendingAction(null);
                }}
                type={pendingAction ? 'warning' : 'info'}
                confirmButtonText={pendingAction ? '삭제' : '확인'}
                cancelButtonText="취소"
                hideCancel={!pendingAction}
            />
            <ConfirmModal
                isOpen={successModalOpen}
                message={successMessage}
                onConfirm={() => setSuccessModalOpen(false)}
                type="success"
                confirmButtonText="확인"
                hideCancel={true}
            />
            <div className={styles.notificationContent}>
            <div className={styles.filterTabs}>
                <button
                    className={`${styles.tab} ${typeTab === 'all' ? styles.active : ''}`}
                    onClick={() => {
                        setTypeTab('all');
                        setCurrentPage(1);
                    }}
                >
                    전체
                    {unreadCounts.all > 0 && <span className={styles.tabBadge}>{unreadCounts.all}</span>}
                </button>
                <button
                    className={`${styles.tab} ${typeTab === 'global' ? styles.active : ''}`}
                    onClick={() => {
                        setTypeTab('global');
                        setCurrentPage(1);
                    }}
                >
                    전체 알림
                    {unreadCounts.global > 0 && <span className={styles.tabBadge}>{unreadCounts.global}</span>}
                </button>
                <button
                    className={`${styles.tab} ${typeTab === 'personal' ? styles.active : ''}`}
                    onClick={() => {
                        setTypeTab('personal');
                        setCurrentPage(1);
                    }}
                >
                    개인 알림
                    {unreadCounts.personal > 0 && <span className={styles.tabBadge}>{unreadCounts.personal}</span>}
                </button>
            </div>

            <div className={styles.notificationListContainer}>
                <div className={styles.header}>
                    <div>
                        <h2>알림 목록</h2>
                        <span className={styles.count}>총 {filteredNotifications.length}건</span>
                    </div>
                    <div className={styles.buttonGroup}>
                        <button
                            className={styles.deleteAllBtn}
                            onClick={handleDeleteAll}
                        >
                            전체 삭제
                        </button>
                        <button
                            className={`${styles.deleteSelectedBtn} ${selectedNotifications.size === 0 ? styles.disabled : ''}`}
                            onClick={handleDeleteSelected}
                            disabled={selectedNotifications.size === 0}
                        >
                            선택 삭제 ({selectedNotifications.size})
                        </button>
                    </div>
                </div>

                <div className={styles.searchSection}>
                    <div className={styles.searchContainer}>
                        <Image
                            src="/search.svg"
                            alt="검색"
                            width={20}
                            height={20}
                            className={styles.searchIcon}
                        />
                        <input
                            type="text"
                            placeholder="검색..."
                            className={styles.searchInput}
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>

                    <div className={styles.filtersContainer}>
                        <label className={styles.unreadToggle}>
                            <input
                                type="checkbox"
                                checked={unreadOnly}
                                onChange={(e) => {
                                    setUnreadOnly(e.target.checked);
                                    setCurrentPage(1);
                                }}
                            />
                            읽지 않은 알림만 보기
                        </label>
                    </div>

                    <div className={styles.selectorsContainer}>
                        <div className={styles.itemsPerPageContainer}>
                            <label className={styles.itemsLabel}>표시 개수:</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    className={styles.itemsSelect}
                                    value={itemsPerPage}
                                    onChange={(e) => {
                                        setItemsPerPage(Number(e.target.value));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value={5}>5개씩 보기</option>
                                    <option value={10}>10개씩 보기</option>
                                    <option value={20}>20개씩 보기</option>
                                    <option value={30}>30개씩 보기</option>
                                    <option value={50}>50개씩 보기</option>
                                </select>
                                <Image
                                    src="/arrow.svg"
                                    alt="드롭다운"
                                    width={16}
                                    height={16}
                                    className={styles.selectArrow}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.tableWrapper}>
                    <table className={styles.documentTable}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'center', width: '40px' }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedNotifications.size === filteredNotifications.length && filteredNotifications.length > 0}
                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                        className={styles.checkbox}
                                    />
                                </th>
                                <th style={{ textAlign: 'center', width: '70px' }}>번호</th>
                                <th className={styles.sortableHeader} style={{ width: '180px' }} onClick={() => handleSort('type')}>
                                    유형{getSortIcon('type')}
                                </th>
                                <th className={styles.sortableHeader} onClick={() => handleSort('title')}>
                                    제목{getSortIcon('title')}
                                </th>
                                <th className={styles.sortableHeader} style={{ width: '140px' }} onClick={() => handleSort('sender_name')}>
                                    발신자{getSortIcon('sender_name')}
                                </th>
                                <th className={styles.sortableHeader} style={{ width: '200px' }} onClick={() => handleSort('created_at')}>
                                    일시{getSortIcon('created_at')}
                                </th>
                                <th className={styles.sortableHeader} style={{ width: '120px', textAlign: 'center' }} onClick={() => handleSort('is_read')}>
                                    상태{getSortIcon('is_read')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentNotifications.length > 0 ? (
                                currentNotifications.map((notification, index) => (
                                    <NotificationItem
                                        key={notification.id}
                                        notification={notification}
                                        index={indexOfFirstItem + index + 1}
                                        onClick={handleNotificationClick}
                                        isSelected={selectedNotifications.has(notification.id)}
                                        onSelect={handleSelectNotification}
                                    />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className={styles.emptyState}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px' }}>
                                            <FiInbox className={styles.emptyIcon} />
                                            <p>검색 결과가 없습니다.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalItems={filteredNotifications.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
        </>
    );
}
