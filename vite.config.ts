import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import basicSsl from '@vitejs/plugin-basic-ssl'

// HTTPS 配置
const httpsConfig = {
  // 如果存在证书文件，使用自定义证书
  key: fs.existsSync(path.resolve(__dirname, 'localhost-key.pem')) 
    ? fs.readFileSync(path.resolve(__dirname, 'localhost-key.pem'))
    : undefined,
  cert: fs.existsSync(path.resolve(__dirname, 'localhost.pem')) 
    ? fs.readFileSync(path.resolve(__dirname, 'localhost.pem'))
    : undefined
}

export default defineConfig({
  plugins: [react(), basicSsl()],
  server: {
    port: 3000,
    open: true,
    // 如果没有证书文件，Vite 会自动生成自签名证书
    ...httpsConfig
  }
})