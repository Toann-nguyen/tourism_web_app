// Component Imports
import Providers from '@components/Providers'
import BlankLayout from '@layouts/BlankLayout'
import NotFound from '@views/NotFound'

// Util Imports
import { getServerMode, getSystemMode } from '@core/utils/serverHelpers'
import ClientProviders from '@/components/ClientProvider'

const NotFoundPage = async () => {
  // Vars
  const direction = 'ltr'
  const mode = await getServerMode()
  const systemMode = await getSystemMode()

  return (
    <Providers direction={direction}>
      <ClientProviders>
        <BlankLayout systemMode={systemMode}>
          <NotFound mode={mode} />
        </BlankLayout>
      </ClientProviders>
    </Providers>
  )
}

export default NotFoundPage
