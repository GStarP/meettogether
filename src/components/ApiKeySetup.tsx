import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Typography, Alert, Space } from 'antd';
import { KeyOutlined, SafetyOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface ApiKeySetupProps {
  onSubmit: (apiKey: string, securityCode: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const ApiKeySetup: React.FC<ApiKeySetupProps> = ({
  onSubmit,
  isLoading,
  error
}) => {
  const [apiKey, setApiKey] = useState('');
  const [securityCode, setSecurityCode] = useState('');

  useEffect(() => {
    const savedApiKey = localStorage.getItem('amap_api_key');
    const savedSecurityCode = localStorage.getItem('amap_security_code');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
    if (savedSecurityCode) {
      setSecurityCode(savedSecurityCode);
    }
  }, []);

  const handleSubmit = () => {
    if (apiKey.trim() && securityCode.trim()) {
      localStorage.setItem('amap_api_key', apiKey.trim());
      localStorage.setItem('amap_security_code', securityCode.trim());
      onSubmit(apiKey.trim(), securityCode.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <Card 
      style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
      title={
        <Space>
          <KeyOutlined />
          <Title level={4} style={{ margin: 0 }}>
            设置高德地图API密钥
          </Title>
        </Space>
      }
    >
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Text>
          请输入您的高德地图API Key和安全密钥以使用地图功能。
          您可以访问高德地图开放平台申请这些密钥。
        </Text>
        
        <Input.Password
          placeholder="请输入高德API Key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          onKeyPress={handleKeyPress}
          size="large"
          prefix={<KeyOutlined />}
        />
        
        <Input.Password
          placeholder="请输入高德API安全密钥"
          value={securityCode}
          onChange={(e) => setSecurityCode(e.target.value)}
          onKeyPress={handleKeyPress}
          size="large"
          prefix={<SafetyOutlined />}
        />

        {error && (
          <Alert
            message="初始化失败"
            description={error}
            type="error"
            showIcon
          />
        )}

        <Button
          type="primary"
          size="large"
          block
          loading={isLoading}
          onClick={handleSubmit}
          disabled={!apiKey.trim() || !securityCode.trim()}
        >
          {isLoading ? '初始化中...' : '开始使用'}
        </Button>
      </Space>
    </Card>
  );
};