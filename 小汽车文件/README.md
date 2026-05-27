# 🚗 小汽车益智乐园

一款面向儿童的小汽车主题益智游戏，包含路线规划、颜色匹配、形状配对和数学计算四种游戏模式。

## 🎮 游戏特色

- **四种游戏模式**: 路线规划、颜色匹配、形状配对、数学计算
- **五个难度级别**: 简单(3-4岁)、中等(5-6岁)、困难(7-8岁)、专家(9-12岁)、大师(13-18岁)
- **计时挑战**: 每个关卡有时间限制
- **连击系统**: 连续答对获得加分奖励
- **障碍物机制**: 高难度关卡包含障碍物

## 🚀 快速开始

### 本地运行

```bash
# 使用Python
python -m http.server 8000

# 或使用Node.js
npm install -g http-server
http-server -p 8000
```

访问: http://localhost:8000/index.html

### 部署到Netlify

1. 点击按钮部署:  
   [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/your-username/car-game)

2. 或手动部署:
   - 创建GitHub仓库并上传所有文件
   - 访问Netlify并连接仓库
   - 自动完成部署

## 📁 项目结构

```
├── index.html      # 游戏主页面
├── game.js         # 游戏核心逻辑
├── styles.css      # 样式文件
├── netlify.toml    # Netlify配置
├── _redirects      # 重定向配置
└── README.md       # 项目说明
```

## 📱 兼容性

- ✅ 桌面浏览器 (Chrome, Firefox, Safari, Edge)
- ✅ 移动端浏览器
- ✅ 响应式设计

## 📄 许可证

MIT License