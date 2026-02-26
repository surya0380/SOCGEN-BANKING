import { Avatar, Button, Layout, Select, Space, Tag, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

const { Header } = Layout

export const AppNavbar = () => {
    const navigate = useNavigate()
    const { t, i18n } = useTranslation()

    const currentLanguage = i18n.resolvedLanguage?.startsWith('es') ? 'es' : 'en'

    return (
        <Header className="app-navbar">
            <div className="app-navbar__brand" onClick={() => navigate('/')}>
                <Typography.Title level={4} style={{ margin: 0, color: '#fff' }}>
                    {t('navbar.brand')}
                </Typography.Title>
                <Tag color="blue">{t('navbar.portalTag')}</Tag>
            </div>

            <Space size="small">
                <Select
                    size="small"
                    value={currentLanguage}
                    style={{ width: 102 }}
                    onChange={(language) => {
                        void i18n.changeLanguage(language)
                    }}
                    options={[
                        { value: 'en', label: 'English' },
                        { value: 'es', label: 'Español' }
                    ]}
                />
                <Button type="default" onClick={() => navigate('/')}>
                    {t('navbar.dashboard')}
                </Button>
                <Button type="primary" danger onClick={() => navigate('/logged-out')}>
                    {t('navbar.logout')}
                </Button>
                <Avatar style={{ backgroundColor: '#1677ff' }}>U</Avatar>
            </Space>
        </Header>
    )
}
