import { Layout } from 'antd'
import {
    DateFilterModule,
    InfiniteRowModelModule,
    NumberFilterModule,
    RowSelectionModule,
    TextFilterModule
} from 'ag-grid-community'
import { AgGridProvider } from 'ag-grid-react'
import { Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom'
import { AppErrorBoundary } from './components/errors/AppErrorBoundary'
import { AppNavbar } from './components/layout/AppNavbar'
import { TransactionsProvider } from './context/TransactionsContext'
import { DashboardPage } from './pages/DashboardPage'
import { LoggedOutPage } from './pages/LoggedOutPage'
import { RouteErrorPage } from './pages/RouteErrorPage'
import { UnauthorizedPage } from './pages/UnauthorizedPage'

const modules = [InfiniteRowModelModule, TextFilterModule, NumberFilterModule, DateFilterModule, RowSelectionModule]
const { Content } = Layout

const AppShell = () => {
    return (
        <Layout className="dashboard-layout">
            <AppNavbar />
            <Content className="dashboard-shell">
                <Outlet />
            </Content>
        </Layout>
    )
}

const router = createBrowserRouter([
    {
        path: '/',
        element: <AppShell />,
        errorElement: <RouteErrorPage />,
        children: [
            { index: true, element: <DashboardPage /> },
            { path: 'logged-out', element: <LoggedOutPage /> },
            { path: '*', element: <UnauthorizedPage /> }
        ]
    }
])

const App = () => {
    return (
        <AppErrorBoundary>
            <TransactionsProvider>
                <AgGridProvider modules={modules}>
                    <RouterProvider router={router} />
                </AgGridProvider>
            </TransactionsProvider>
        </AppErrorBoundary>
    )
}

export default App
