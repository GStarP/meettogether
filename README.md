# MeetTogether - 会面地点规划应用

一个基于高德地图API的Web应用，帮助多人快速找到最优的会面地点。

## 功能特点

- 🎯 **智能中点计算** - 基于用户坐标计算几何中点
- 🗺️ **地图集成** - 集成高德地图，提供直观的地图展示
- 🔍 **地点搜索** - 在中点附近搜索餐厅、商场、KTV等聚会场所
- 🚗 **路径规划** - 支持驾车、步行、公交、骑行多种交通方式
- 📍 **定位服务** - 支持获取当前位置作为出发点
- 📱 **响应式设计** - 适配桌面和移动设备

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI组件**: Ant Design
- **地图服务**: 高德地图JavaScript API
- **状态管理**: React Hooks

## 快速开始

### 1. 获取API Key

1. 访问[高德地图开放平台](https://lbs.amap.com/)
2. 注册账号并创建应用
3. 获取Web端JavaScript API Key

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

### 4. 构建生产版本

```bash
npm run build
```

## 使用说明

1. **设置API Key**: 首次使用时输入高德地图API Key
2. **添加会面人员**: 输入每个参与者的姓名和地址
3. **选择聚会类型**: 选择餐厅、商场、KTV等场所类型
4. **计算会面地点**: 系统自动计算中点并推荐附近场所
5. **查看详细信息**: 点击地图标记查看路径详情

## 项目结构

```
src/
├── components/          # React组件
│   ├── ApiKeySetup.tsx  # API Key设置
│   ├── ControlPanel.tsx # 控制面板
│   ├── MainLayout.tsx   # 主布局
│   ├── MapContainer.tsx # 地图容器
│   ├── MapMarkers.tsx   # 地图标记
│   └── RouteDetails.tsx # 路径详情
├── hooks/              # 自定义Hooks
│   ├── useAMap.ts      # 高德地图Hook
│   └── useMeetupCalculation.ts # 计算逻辑Hook
├── services/           # 服务层
│   └── amap.ts         # 高德地图服务
├── types/              # TypeScript类型定义
│   └── index.ts
├── utils/              # 工具函数
│   ├── index.ts
│   └── errorHandler.ts
└── App.tsx             # 主应用组件
```

## API Key配置

### 安全码配置

高德地图API需要配置安全码（securityJsCode）：

```javascript
window._AMapSecurityConfig = {
  securityJsCode: '您的安全码'
};
```

### 权限配置

确保您的API Key具有以下权限：
- Web端JavaScript API
- 地图显示
- 地理编码
- 地点搜索
- 路径规划

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 注意事项

1. **API Key安全**: 请妥善保管您的API Key，避免泄露
2. **调用限制**: 高德地图API有调用频率限制，请合理使用
3. **网络环境**: 确保网络环境可以访问高德地图服务
4. **定位权限**: 使用定位功能需要浏览器定位权限

## 故障排除

### 常见问题

1. **地图加载失败**
   - 检查API Key是否正确
   - 确认网络连接正常
   - 检查浏览器控制台错误信息

2. **地理编码失败**
   - 确认地址格式正确
   - 检查API Key权限
   - 尝试使用更详细的地址

3. **定位失败**
   - 检查浏览器定位权限
   - 确认设备支持定位功能
   - 尝试手动输入地址

## 贡献指南

欢迎提交Issue和Pull Request来改进这个项目！

## 许可证

MIT License

## 更新日志

### v1.0.0
- 实现基础的会面地点计算功能
- 集成高德地图API
- 支持多种交通方式路径规划
- 响应式UI设计