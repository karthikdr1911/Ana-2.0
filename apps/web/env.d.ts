/// <reference types="node" />

namespace NodeJS {
  interface ProcessEnv {
    // Next.js
    NODE_ENV: 'development' | 'production' | 'test'
    
    // Supabase
    NEXT_PUBLIC_SUPABASE_URL: string
    NEXT_PUBLIC_SUPABASE_ANON_KEY: string
    SUPABASE_SERVICE_ROLE_KEY: string
    
    // OAuth
    GOOGLE_CLIENT_ID: string
    GOOGLE_CLIENT_SECRET: string
    
    // NextAuth
    NEXTAUTH_URL: string
    NEXTAUTH_SECRET: string
    
    // App Configuration
    APP_SINGLE_USER_EMAIL: string
    TIMEZONE_DEFAULT: string
    
    // OpenAI
    OPENAI_API_KEY: string
  }
}
