import { useTranslations } from 'next-intl';

const TourismThumbnailPlaceHolder = ({ minHeight = 200 }: { minHeight?: number }) => {
  const t = useTranslations('common');

  return (
    <div
      className="flex flex-col items-center justify-center bg-primaryLight"
      style={{
        height: '100%',
        width: '100%',
        minHeight,
      }}
    >
      <i className="tabler-plus text-6xl text-primary" style={{ marginBottom: '8px' }} />
      <span className="text-primary text-sm">{t('tai_anh')}</span>
    </div>
  );
};

export default TourismThumbnailPlaceHolder;
