import React, { useState } from 'react';
import { Layout, ConfigProvider, theme, App as AntdApp } from 'antd';
import { ApiKeySetup } from './components/ApiKeySetup';
import { MainLayout } from './components/MainLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useAMap } from './hooks/useAMap';

const { Content } = Layout;

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [securityCode, setSecurityCode] = useState<string>('');
  const { isInitialized, isLoading, error, init } = useAMap();

  const handleApiKeySubmit = async (key: string, code: string) => {
    setApiKey(key);
    setSecurityCode(code);
    await init(key, code);
  };

  if (!isInitialized) {
    return (
      <ConfigProvider
        theme={{
          algorithm: theme.defaultAlgorithm,
        }}
      >
        <ErrorBoundary>
          <AntdApp>
          <Layout style={{ minHeight: '100vh' }}>
            <Content style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              background: '#f5f5f5',
              paddingLeft: '1rem',
              paddingRight: '1rem',
            }}>
              <ApiKeySetup 
                onSubmit={handleApiKeySubmit}
                isLoading={isLoading}
                error={error}
              />
            </Content>
          </Layout>

          </AntdApp>
        </ErrorBoundary>
      </ConfigProvider>
    );
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
      }}
    >
      <ErrorBoundary>
        <Layout style={{ minHeight: '100vh' }}>
          <MainLayout apiKey={apiKey} securityCode={securityCode} />
        </Layout>
      </ErrorBoundary>
    </ConfigProvider>
  );
};

export default App;