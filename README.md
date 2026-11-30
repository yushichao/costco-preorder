# Costco 代买

面向微信群分享的手机下单网站。顾客选商品、填写姓名和电话并提交订单，店主在后台查看待采购汇总，采购后联系顾客付款和取货。

## 本地运行

使用 Node.js 22，创建独立的 Supabase 项目，在仓库根目录创建 .env.local 并配置：

- DATABASE_URL（应用数据库连接）
- MIGRATION_DATABASE_URL（可选，迁移用 Session pooler 或 Direct connection）
- NEXT_PUBLIC_SUPABASE_URL（项目 URL）
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY（公开密钥）
- PREORDER_CUTOFF（可选，首次设置前的截单时间，例如 2026-12-06T20:00:00+09:00，必须包含时区）
- PREORDER_PICKUP（可选，首次设置前的取货时间和地点）

在 /admin 的「接单设置」保存开放状态、截单时间（日本时间）和取货安排。保存后首页和下单接口即时读取新配置。首次保存前会使用 PREORDER_CUTOFF 和 PREORDER_PICKUP，未配置则暂停接单。上架时填写本批可接单数量。采购汇总包含所有待采购订单，开启下一批前请处理上一批的待采购订单。

依次运行 npm ci、npm run db:migrate、npm run dev。先在 Supabase Authentication 创建管理员用户，再执行 npm run db:make-admin -- admin@example.com。访问 /admin 登录后台。
