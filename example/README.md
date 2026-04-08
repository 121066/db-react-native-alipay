## 发布

```bash
# 预览发布内容（不实际发布）
npm run release:dry

# 发布正式版
npm run release

# 发布 beta 版
npm run release:beta

# 自动升版本号并发布
npm run release:patch   # 1.0.0 → 1.0.1
npm run release:minor   # 1.0.0 → 1.1.0
npm run release:major   # 1.0.0 → 2.0.0
```