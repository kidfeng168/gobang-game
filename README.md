# 五子棋游戏 (Gobang Game)

一个基于 HTML5 Canvas 的五子棋游戏，支持双人对战。

## 在线体验

访问 [GitHub Pages](https://kidfeng168.github.io/gobang-game/) 即可在线游玩。

## 功能特点

- **双人对战**：黑白双方轮流落子
- **智能判断**：自动检测胜负和平局
- **精美界面**：Canvas 绘制棋盘和渐变棋子
- **标准棋盘**：15×15 规格，含 9 个星位标记
- **响应式设计**：适配不同屏幕尺寸

## 游戏规则

1. 黑棋先行，双方轮流在棋盘交叉点落子
2. 先将五枚棋子连成一条直线（横、竖、斜）者获胜
3. 棋盘填满仍未分胜负则为平局

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)

## 本地运行

```bash
# 克隆仓库
git clone https://github.com/kidfeng168/gobang-game.git

# 进入目录
cd gobang-game

# 用浏览器打开 index.html
# 或启动本地服务器
npx serve .
```

## 项目结构

```
gobang-game/
├── index.html      # 页面结构
├── style.css       # 样式文件
├── game.js         # 游戏逻辑
├── .gitignore      # Git 忽略配置
└── README.md       # 项目说明
```

## 预览截图

![五子棋游戏截图](screenshot.png)

## 作者

[@kidfeng168](https://github.com/kidfeng168)

## License

MIT
