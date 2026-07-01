import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

import { jwtDecode } from "jwt-decode";

import { authService } from '../api';

declare module 'next-auth' {
    interface Session {
        accessToken: string;
        refreshToken: string;
        accessTokenExpires: number;
        error?: string;
    }

    interface User {
        accessToken: string;
        refreshToken: string;
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        accessToken: string;
        refreshToken: string;
        accessTokenExpires: number;
        error?: string;
    }
}

/**
 * Refresh the access token using the refresh token
 */
async function refreshAccessToken(token: any) {
    try {
        const response = await authService.refresh({
            headers: {
                Authorization: `Bearer ${token.refreshToken}`,
            },
        });

        if (response.data) {
            const decoded = jwtDecode(response.data.accessToken);

            return {
                ...token,
                accessToken: response.data.accessToken,
                refreshToken: response.data.refreshToken,
                accessTokenExpires: (decoded.exp as number) * 1000,
            };
        }
    } catch (error) {
        console.log('Error refreshing access token:', error);

        return {
            ...token,
            accessToken: null,
            error: 'RefreshAccessTokenError',
        };
    }
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                username: { label: 'Username', type: 'text' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) {
                    return null;
                }

                try {
                    const response = await authService.login({
                        username: credentials.username,
                        password: credentials.password,
                    });

                    if (response.data) {
                        // Return user object with tokens
                        return {
                            id: credentials.username,
                            accessToken: response.data.accessToken,
                            refreshToken: response.data.refreshToken,
                        };
                    }

                    return null;
                } catch (error) {
                    console.log('Login error:', error);

                    return null;
                }
            },
        }),
    ],
    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    callbacks: {
        async jwt({ token, user, account }) {
            // Initial sign in
            if (account && user) {
                const decoded = jwtDecode(user.accessToken);

                return {
                    accessToken: user.accessToken,
                    refreshToken: user.refreshToken,
                    accessTokenExpires: (decoded.exp as number) * 1000,
                    user: {
                        id: user.id,
                    },
                };
            }

            // Return previous token if the access token has not expired yet
            if (Date.now() < token.accessTokenExpires) {
                return token;
            }

            // Access token has expired, try to refresh it
            return refreshAccessToken(token);
        },
        async session({ session, token }) {
            session.accessToken = token.accessToken;
            session.refreshToken = token.refreshToken;
            session.error = token.error;

            return session;
        },
    },
    pages: {
        signIn: '/login',
        error: '/auth/error',
    },
    debug: process.env.NODE_ENV === 'development',
}; 
