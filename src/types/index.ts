// src/types/index.ts

export interface Book {
    id: string;
    title: string;
    author?: string;
    description?: string;
    tag: string;
    url: string;
    file_id: string;
    cover_url?: string;
    is_active: boolean;
    created_at: string;
    updated_at?: string;
}

export interface Profile {
    id: string;
    email: string;
    full_name?: string;
    avatar_url?: string;
    bio?: string;
    role: 'user' | 'admin';
    is_active: boolean;
    created_at: string;
    updated_at?: string;
}

export interface ContactMessage {
    id: string;
    name: string;
    email: string;
    message: string;
    created_at: string;
    is_read: boolean;
}

export interface NewsletterSubscriber {
    id: string;
    email: string;
    subscribed_at: string;
    is_active: boolean;
}

export interface AdminStats {
    totalBooks: number;
    totalUsers: number;
    totalMessages: number;
    totalSubscribers: number;
    newUsersThisWeek: number;
    newBooksThisWeek: number;
}
