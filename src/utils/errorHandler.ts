import { message } from 'antd';

export class ErrorHandler {
  private static instance: ErrorHandler;

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  handleError(error: Error | string, context?: string): void {
    const errorMessage = error instanceof Error ? error.message : error;
    const fullMessage = context ? `${context}: ${errorMessage}` : errorMessage;
    
    console.error('Error:', fullMessage, error);
    
    // 根据错误类型显示不同的消息
    if (errorMessage.includes('Network Error')) {
      message.error('网络连接失败，请检查网络设置');
    } else if (errorMessage.includes('API Key')) {
      message.error('API Key无效，请检查配置');
    } else if (errorMessage.includes('geocoding')) {
      message.error('地址解析失败，请检查地址格式');
    } else if (errorMessage.includes('permission')) {
      message.error('权限不足，请检查API Key配置');
    } else {
      message.error(fullMessage || '操作失败，请重试');
    }
  }

  handleSuccess(msg: string): void {
    message.success(msg);
  }

  handleWarning(msg: string): void {
    message.warning(msg);
  }

  handleInfo(msg: string): void {
    message.info(msg);
  }
}

export const errorHandler = ErrorHandler.getInstance();