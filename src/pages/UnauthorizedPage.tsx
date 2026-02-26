import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

export const UnauthorizedPage = () => {
    const navigate = useNavigate()
    const { t } = useTranslation()

    return (
        <Result
            status="403"
            title={t('pages.unauthorized.title')}
            subTitle={t('pages.unauthorized.subtitle')}
            extra={
                <Button type="primary" onClick={() => navigate('/')}>
                    {t('pages.unauthorized.back')}
                </Button>
            }
        />
    )
}
