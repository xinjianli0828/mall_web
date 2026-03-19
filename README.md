# 枫枫宠物商城 - 前端项目

## 项目简介
基于 React 18 + TypeScript + Tailwind CSS + Ant Design 构建的宠物用品电商商城前端项目。

## 技术栈
- React 18
- TypeScript
- Tailwind CSS v3
- Ant Design 5
- React Router v6
- Vite

## 项目结构
```
web/
├── src/
│   ├── components/      # 公共组件
│   │   ├── Header.tsx   # 顶部导航栏
│   │   ├── ProductCard.tsx  # 商品卡片
│   │   └── Sidebar.tsx  # 侧边栏
│   ├── contexts/        # 全局状态管理
│   │   └── AppContext.tsx
│   ├── mock/           # Mock数据
│   │   └── index.ts
│   ├── pages/          # 页面组件
│   │   ├── Home.tsx           # 首页
│   │   ├── ProductDetail.tsx  # 商品详情页
│   │   ├── Cart.tsx           # 购物车
│   │   ├── OrderConfirm.tsx   # 订单确认页
│   │   ├── MyOrders.tsx       # 我的订单
│   │   ├── OrderDetail.tsx    # 订单详情
│   │   ├── MyComments.tsx     # 我的评价
│   │   └── AdminOrders.tsx    # 商家后台-订单管理
│   ├── types/          # TypeScript类型定义
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## 快速开始

### 1. 安装依赖
```bash
cd web
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```

### 3. 构建生产版本
```bash
npm run build
```

## 页面路由
- `/` - 商城首页
- `/product/:id` - 商品详情页
- `/cart` - 购物车
- `/order/confirm` - 订单确认页
- `/orders` - 我的订单
- `/order/:id` - 订单详情
- `/comments` - 我的评价
- `/admin/orders` - 商家后台-订单管理

## 设计规范
- 品牌主色: #FF4D6F
- 优先适配PC端1920px宽度，最小适配1200px
- 使用Mock数据完成页面渲染与交互模拟