'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@mui/material';

import { Link, useRouter } from '@/i18n/navigation';

export default function HomePage() {
    const t = useTranslations('HomePage');

    const router = useRouter();

    return (
        <div>
            <h1>{t('title')}</h1>
            <Button variant="contained" color="primary" onClick={() => router.push('/login')}>{t('about')}</Button>
            <Link href="/login">{t('about')}</Link>
        </div>
    );
}
