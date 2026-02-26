import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom'

export const RouteErrorPage = () => {
    const routeError = useRouteError()
    const navigate = useNavigate()
    const { t } = useTranslation()

    const message = isRouteErrorResponse(routeError)
        ? routeError.statusText
        : routeError instanceof Error
            ? routeError.message
            : t('pages.routeError.subtitleFallback')

    return (
        <Result
            status="error"
            title={t('pages.routeError.title')}
            subTitle={message}
            extra={
                <Button type="primary" onClick={() => navigate('/')}>
                    {t('pages.routeError.back')}
                </Button>
            }
        />
    )
}
