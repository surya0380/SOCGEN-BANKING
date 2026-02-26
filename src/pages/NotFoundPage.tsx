import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

export const NotFoundPage = () => {
    const navigate = useNavigate()
    const { t } = useTranslation()

    return (
        <Result
            status="404"
            title={t('pages.notFound.title')}
            subTitle={t('pages.notFound.subtitle')}
            extra={
                <Button type="primary" onClick={() => navigate('/')}>
                    {t('pages.notFound.back')}
                </Button>
            }
        />
    )
}
