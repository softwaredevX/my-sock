# Open<span style="color: #7c3aed">Books</span> — Psychology Digital Library

A modern, high-performance digital library platform specializing in psychology literature. Built with Next.js 15, Supabase, and Tailwind CSS, OpenBooks offers a premium, glassmorphic reading experience with robust administrative controls and secure authentication.

## ✨ Features

- **Premium UI/UX**: Stunning dark-mode interface with glassmorphism, smooth animations, and responsive layouts.
- **Secure Authentication**: Complete auth flow with Supabase, featuring role-based access control (RBAC).
- **Comprehensive Admin Panel**:
  - **User Management**: Promote/demote roles, ban/unban users, and permanent deletion via Service Role.
  - **Book Management**: Full CRUD operations for the library collection.
  - **Analytics**: Real-time stats for users, books, and messages.
- **Strict Security**: High-complexity password validation and server-side role verification.
- **Library Features**: Curated psychology collection with searchable filters and instant access.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Database & Auth**: [Supabase](https://supabase.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: CSS Keyframes & Standard Transitions

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- A Supabase project (URL, Anon Key, and Service Role Key)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd mysock
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

- `src/app`: Next.js App Router (pages and API routes)
- `src/components`: Reusable UI components and layouts
- `src/lib`: Core utilities (Supabase clients, auth helpers)
- `src/types`: TypeScript definitions
- `supabase`: Database schema and migration files

## 📄 License

This project is licensed under the MIT License.
