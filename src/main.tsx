import 'antd/dist/reset.css'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import './style.css'
import './i18n'

import { ConfigProvider, theme } from 'antd'
import { createRoot } from 'react-dom/client'
import App from './App'

const container = document.getElementById('app')

if (!container) {
    throw new Error('Root element #app not found')
}

createRoot(container).render(
    <ConfigProvider
        theme={{
            algorithm: theme.compactAlgorithm,
            token: {
                colorPrimary: '#1e4fbf',
                colorInfo: '#1e4fbf',
                colorSuccess: '#1f8f5f',
                colorWarning: '#b7791f',
                colorError: '#ba3d3d',
                colorBgBase: '#f4f7fb',
                colorBgLayout: '#edf2f8',
                colorTextBase: '#10233f',
                colorBorder: '#d7e0ed',
                borderRadius: 10,
                fontSize: 13
            },
            components: {
                Layout: {
                    headerBg: '#14253f',
                    bodyBg: '#edf2f8'
                },
                Card: {
                    colorBgContainer: '#ffffff',
                    headerBg: '#ffffff'
                },
                Button: {
                    borderRadius: 8
                }
            }
        }}
    >
        <App />
    </ConfigProvider>
)
