import React from 'react';
import { Spin, Typography } from 'antd';

const { Text } = Typography;

interface LoadingOverlayProps {
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ 
  message = '加载中...' 
}) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999,
      flexDirection: 'column'
    }}>
      <Spin size="large" />
      <Text style={{ marginTop: 16, fontSize: 16 }}>{message}</Text>
    </div>
  );
};