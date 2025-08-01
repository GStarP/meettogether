export interface SearchConfig {
  radius: number; // 搜索半径（米）
  keywords: string[]; // 搜索关键词列表
  pageSize: number; // 每页显示结果数量
  pageIndex: number; // 页码
  extensions: string; // 返回数据扩展
}

export const searchConfig: SearchConfig = {
  radius: 2000, // 搜索半径2公里
  keywords: ["餐厅", "娱乐", "商场"], // 目标地点类型
  pageSize: 10, // 每页显示10个结果
  pageIndex: 1, // 第一页
  extensions: "all", // 返回所有扩展信息
};

// 可以通过修改这个对象来调整搜索参数
export const updateSearchConfig = (newConfig: Partial<SearchConfig>) => {
  Object.assign(searchConfig, newConfig);
};
