import React from 'react';
import { Card, Typography, Steps, List, Tag, Space } from 'antd';
import { 
  UserAddOutlined, 
  EnvironmentOutlined, 
  SearchOutlined,
  CarOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;

export const HelpGuide: React.FC = () => {
  const steps = [
    {
      title: '设置API Key',
      description: '输入高德地图API Key',
      icon: <EnvironmentOutlined />
    },
    {
      title: '添加会面人员',
      description: '输入姓名和地址',
      icon: <UserAddOutlined />
    },
    {
      title: '选择聚会类型',
      description: '选择餐厅、商场等',
      icon: <SearchOutlined />
    },
    {
      title: '计算会面地点',
      description: '获取最优推荐',
      icon: <CarOutlined />
    }
  ];

  const tips = [
    {
      title: '获取API Key',
      description: '访问高德地图开放平台申请Web端JavaScript API Key',
      type: 'info'
    },
    {
      title: '地址格式',
      description: '请输入详细的地址，如：北京市朝阳区三里屯',
      type: 'warning'
    },
    {
      title: '使用当前位置',
      description: '点击"使用当前位置"可快速获取当前坐标',
      type: 'success'
    },
    {
      title: '查看路径详情',
      description: '点击地图上的标记可查看详细的路径信息',
      type: 'processing'
    }
  ];

  return (
    <Card title="使用指南" size="small">
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <Title level={5}>操作步骤</Title>
          <Steps direction="vertical" size="small" current={-1}>
            {steps.map((step, index) => (
              <Step
                key={index}
                title={step.title}
                description={step.description}
                icon={step.icon}
              />
            ))}
          </Steps>
        </div>

        <div>
          <Title level={5}>使用技巧</Title>
          <List
            dataSource={tips}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  title={
                    <Space>
                      {item.title}
                      <Tag color={item.type}>{item.type}</Tag>
                    </Space>
                  }
                  description={item.description}
                />
              </List.Item>
            )}
          />
        </div>

        <div>
          <Title level={5}>注意事项</Title>
          <Paragraph>
            <Text type="secondary">
              • 至少需要添加两个用户才能计算会面地点<br/>
              • 请确保浏览器支持定位功能以使用当前位置<br/>
              • 路径规划基于实时交通数据，仅供参考<br/>
              • 建议提前联系推荐地点确认营业状态
            </Text>
          </Paragraph>
        </div>
      </Space>
    </Card>
  );
};