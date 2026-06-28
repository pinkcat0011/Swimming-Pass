# 游泳卡管理系统

多人拼卡游泳次数管理系统。前端 React + 后端 Node.js + SQLite，所有设备通过同一网址访问共享数据。

## 项目结构

```
swim-card/
├── package.json          # 服务端依赖
├── server.js             # Express API 服务
├── db-init.js            # SQLite 初始化
├── client/               # 前端 (Vite + React)
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api.js        # API 客户端
│       ├── index.css
│       └── components/
│           ├── Home.jsx
│           ├── RecordModal.jsx
│           ├── Records.jsx
│           ├── Members.jsx
│           ├── Settings.jsx
│           ├── Stats.jsx
│           └── Logs.jsx
```

## 快速开始

### 安装依赖

```bash
# 服务端
npm install

# 前端
cd client && npm install && cd ..
```

### 开发模式

```bash
# 同时启动服务端 (port 3000) 和前端 (port 5173)
npm run dev
```

访问 http://localhost:5173 开发，API 请求自动代理到 3000 端口。

### 生产部署

```bash
# 构建前端
cd client && npm run build && cd ..

# 启动服务
npm start
```

访问 http://localhost:3000 即可。

## 部署到服务器

### 方式一：直接部署

1. 将项目上传到服务器
2. 安装 Node.js (v18+)
3. 执行：
   ```bash
   npm install
   cd client && npm install && npm run build && cd ..
   NODE_ENV=production node server.js
   ```
4. 使用 nginx 反向代理或直接暴露 3000 端口

### 方式二：Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY client/package*.json ./client/
RUN npm install && cd client && npm install
COPY . .
RUN cd client && npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build -t swim-card .
docker run -p 3000:3000 -v $(pwd)/data:/app/data swim-card
```

### 方式三：Vercel / Railway

将项目部署到支持 Node.js 的平台，设置启动命令为 `npm start`。

## 数据说明

- 数据保存在 `swim-card.db` 文件（SQLite）
- 所有设备访问同一网址即可查看和编辑相同数据
- 建议定期备份 `swim-card.db` 文件，或使用「导出 Excel/CSV」功能

## 功能清单

| 模块 | 功能 |
|------|------|
| 首页 | 总次数/已用/剩余统计，柱状图，成员使用分布，一键撤销，余额不足提醒 |
| 新增记录 | 选择游泳人、日期、次数(1-10)、备注 |
| 记录查询 | 按成员/日期范围/备注搜索，编辑，删除 |
| 成员管理 | 新增/编辑/删除成员 |
| 统计 | 柱状图、饼图、排名表格 |
| 设置 | 修改总次数、余额提醒阈值 |
| 日志 | 所有操作记录带时间戳 |
| 导出 | Excel (.xlsx) 和 CSV |

## 技术栈

- **前端**: React 19 + Vite + Tailwind CSS v4 + Recharts
- **后端**: Express + better-sqlite3
- **数据同步**: REST API，所有客户端共享同一数据库
