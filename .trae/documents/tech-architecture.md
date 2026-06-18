## 1. 架构设计

```mermaid
flowchart TB
    "UI层" --> "逻辑层"
    "逻辑层" --> "数据层"
    
    subgraph "UI层"
        "九宫格面板组件"
        "连线画布 Canvas"
        "提示信息组件"
        "模式切换按钮"
    end
    
    subgraph "逻辑层"
        "手势轨迹检测"
        "密码比对引擎"
        "动画控制"
        "模式管理"
    end
    
    subgraph "数据层"
        "localStorage"
    end
```

## 2. 技术说明

- **前端**：React@18 + Tailwind CSS@3 + Vite
- **初始化工具**：Vite
- **后端**：无（纯前端应用）
- **数据存储**：浏览器 localStorage

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面，包含九宫格解锁/设置功能 |

## 4. 核心数据结构

### 4.1 手势密码编码

将九宫格的 9 个圆点按位置编号 0-8（从左到右、从上到下），用户绘制的轨迹存储为编号数组：

```typescript
type GesturePattern = number[];

// 示例：L形轨迹 → [0, 3, 6, 7, 8]
```

### 4.2 localStorage 数据格式

```typescript
interface StoredData {
  pattern: string; // GesturePattern 的 JSON 字符串
}
// Key: "gesture-password"
```

## 5. 核心组件设计

### 5.1 组件结构

```
App
├── StatusHint        // 顶部提示信息
├── GesturePad        // 九宫格面板
│   ├── Dot × 9       // 圆点组件
│   └── LineCanvas    // 连线画布（SVG叠加层）
└── ActionBar         // 底部操作按钮
```

### 5.2 关键交互逻辑

1. **手势检测**：mousedown/touchstart 开始 → mousemove/touchmove 实时检测经过的圆点 → mouseup/touchend 结束
2. **圆点命中**：计算鼠标/触点坐标与各圆点中心距离，小于阈值即命中
3. **连线渲染**：SVG `<line>` 或 `<polyline>` 实时连接已命中的圆点序列，附加发光滤镜
4. **密码比对**：将绘制轨迹数组与存储数组进行逐元素严格比对
5. **动画调度**：成功/失败后触发 CSS 动画类切换，动画结束后重置状态

## 6. 性能考量

- 连线渲染使用 SVG 而非 Canvas，利用 CSS 动画实现发光效果
- 触摸事件使用 `preventDefault` 防止页面滚动
- 使用 `requestAnimationFrame` 优化拖拽时的渲染性能
- 圆点命中检测使用距离阈值而非像素碰撞，减少计算量
