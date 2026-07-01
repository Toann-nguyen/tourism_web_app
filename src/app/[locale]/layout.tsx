import { notFound } from 'next/navigation';

import { NextIntlClientProvider } from 'next-intl';

import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

import type { Locale } from '@/i18n/routing';
import { routing } from '@/i18n/routing';

// MUI Imports

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'


export const metadata = {
    title: 'Infinilab Asia',
    description: 'Infinilab Asia'
}

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: Locale }>;
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;

    if (!routing.locales.includes(locale)) {
        notFound();
    }

    let messages;

    try {
        messages = (await import(`../../../messages/${locale}.json`)).default;
    } catch (error) {
        notFound();
    }

    const systemMode = await getSystemMode()
    const direction = 'ltr'

    return (
        <html id='__next' lang={locale} dir={direction} suppressHydrationWarning>
            <body className='flex is-full min-bs-full flex-auto flex-col'>
                <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
                <NextIntlClientProvider locale={locale} messages={messages}>
                    {children}
                </NextIntlClientProvider>
            </body>
        </html>
    );
} 
