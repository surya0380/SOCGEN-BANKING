import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

export const LoggedOutPage = () => {
    const navigate = useNavigate()
    const { t } = useTranslation()

    return (
        <Result
            status="success"
            title={t('pages.loggedOut.title')}
            subTitle={t('pages.loggedOut.subtitle')}
            extra={
                <Button type="primary" onClick={() => navigate('/')}>
                    {t('pages.loggedOut.back')}
                </Button>
            }
        />
    )
}
