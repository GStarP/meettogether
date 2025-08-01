import React, { useState } from 'react';
import { 
  Modal, 
  Typography, 
  Table, 
  Tag, 
  Space, 
  Select, 
  Button,
  Descriptions,
  Card
} from 'antd';
import { 
  UserLocation, 
  MeetupLocation, 
  TravelMode, 
  TravelInfo 
} from '../types';
import { formatDistance, formatDuration } from '../utils';

const { Text } = Typography;
const { Option } = Select;

interface RouteDetailsProps {
  visible: boolean;
  onClose: () => void;
  users: UserLocation[];
  selectedLocation: MeetupLocation | null;
}

const travelModes: { value: TravelMode; label: string; color: string }[] = [
  { value: 'driving', label: '驾车', color: 'blue' },
  { value: 'walking', label: '步行', color: 'green' },
  { value: 'transit', label: '公交', color: 'orange' },
  { value: 'riding', label: '骑行', color: 'purple' }
];

export const RouteDetails: React.FC<RouteDetailsProps> = ({
  visible,
  onClose,
  users,
  selectedLocation
}) => {
  const [selectedMode, setSelectedMode] = useState<TravelMode>('driving');
  const [routeData, setRouteData] = useState<{[key: string]: TravelInfo}>({});
  const [loading, setLoading] = useState(false);

  const handleModeChange = async (mode: TravelMode) => {
    if (!selectedLocation) return;
    
    setSelectedMode(mode);
    
    // 如果已经有缓存的数据，直接使用
    if (routeData[mode]) {
      return;
    }

    setLoading(true);
    try {
      // 这里应该调用实际的路径规划API
      // 暂时使用模拟数据
      const mockData: {[key: string]: TravelInfo} = {
        driving: {
          distance: 5000,
          duration: 1200,
          cost: 25,
          steps: ['出发', '主干道', '到达']
        },
        walking: {
          distance: 4500,
          duration: 3600,
          steps: ['出发', '步行路线', '到达']
        },
        transit: {
          distance: 5500,
          duration: 2400,
          cost: 4,
          steps: ['步行至地铁站', '地铁2号线', '到达']
        },
        riding: {
          distance: 4800,
          duration: 1800,
          steps: ['出发', '自行车道', '到达']
        }
      };

      setRouteData(prev => ({ ...prev, [mode]: mockData[mode] }));
    } catch (error) {
      console.error('Failed to get route info:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: '用户',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <Text strong>{name}</Text>
    },
    {
      title: '距离',
      dataIndex: 'distance',
      key: 'distance',
      render: (distance: number) => formatDistance(distance)
    },
    {
      title: '时间',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration: number) => formatDuration(duration)
    },
    {
      title: '费用',
      dataIndex: 'cost',
      key: 'cost',
      render: (cost: number) => cost ? `¥${cost}` : '免费'
    }
  ];

  const tableData = users.map(user => {
    const routeInfo = routeData[selectedMode];
    return {
      key: user.id,
      name: user.name,
      distance: routeInfo?.distance || 0,
      duration: routeInfo?.duration || 0,
      cost: routeInfo?.cost || 0
    };
  });

  const totalDistance = tableData.reduce((sum, item) => sum + item.distance, 0);
  const avgDuration = tableData.length > 0 
    ? tableData.reduce((sum, item) => sum + item.duration, 0) / tableData.length 
    : 0;
  const totalCost = tableData.reduce((sum, item) => sum + item.cost, 0);

  if (!selectedLocation) return null;

  return (
    <Modal
      title={
        <Space>
          <span>路径详情</span>
          <Tag color="blue">{selectedLocation.name}</Tag>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={800}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Card size="small">
          <Descriptions column={3}>
            <Descriptions.Item label="地点名称">
              {selectedLocation.name}
            </Descriptions.Item>
            <Descriptions.Item label="地址">
              {selectedLocation.address}
            </Descriptions.Item>
            <Descriptions.Item label="类型">
              {selectedLocation.type}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card size="small" title="交通方式选择">
          <Space>
            <Text>选择交通方式：</Text>
            <Select
              value={selectedMode}
              onChange={handleModeChange}
              style={{ width: 120 }}
              loading={loading}
            >
              {travelModes.map(mode => (
                <Option key={mode.value} value={mode.value}>
                  <Tag color={mode.color}>{mode.label}</Tag>
                </Option>
              ))}
            </Select>
          </Space>
        </Card>

        <Card size="small" title="路径统计">
          <Descriptions column={4}>
            <Descriptions.Item label="总距离">
              {formatDistance(totalDistance)}
            </Descriptions.Item>
            <Descriptions.Item label="平均时间">
              {formatDuration(avgDuration)}
            </Descriptions.Item>
            <Descriptions.Item label="总费用">
              ¥{totalCost}
            </Descriptions.Item>
            <Descriptions.Item label="交通方式">
              <Tag color={travelModes.find(m => m.value === selectedMode)?.color}>
                {travelModes.find(m => m.value === selectedMode)?.label}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card size="small" title="各用户路径信息">
          <Table
            dataSource={tableData}
            columns={columns}
            pagination={false}
            size="small"
            loading={loading}
          />
        </Card>

        <div style={{ textAlign: 'right' }}>
          <Button type="primary" onClick={onClose}>
            关闭
          </Button>
        </div>
      </Space>
    </Modal>
  );
};