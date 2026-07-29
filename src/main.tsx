import React from 'react'
import ReactDOM from 'react-dom/client'
import { App as AntApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AppStoreProvider } from './store/AppStore'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN} theme={{
      token: {
        colorPrimary: '#0b6655', colorInfo: '#0b6655', colorSuccess: '#2f855a',
        colorWarning: '#d97706', colorError: '#c2413b', borderRadius: 6,
        fontSize: 14, controlHeight: 34, colorBgLayout: '#f3f5f6', colorBorder: '#dfe4e2',
        fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
      },
      components: {
        Layout: { siderBg: '#17201f', headerBg: '#ffffff' },
        Menu: { darkItemBg: '#17201f', darkItemSelectedBg: '#0b6655', darkItemHoverBg: '#23312f', itemHeight: 44 },
        Table: { headerBg: '#f6f8f7', headerColor: '#42504d', rowHoverBg: '#f3faf7', cellPaddingBlock: 11 },
        Button: { fontWeight: 500 },
      },
    }}>
      <AntApp>
        <BrowserRouter>
          <AppStoreProvider><App /></AppStoreProvider>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>,
)
