<!-- RDFZ lesson integration -->
# 训练助手宿主接入说明

本仓库采用 shared 静态模式：schoolData=true、bridge=false、useRuntime=false。没有已提交的可浏览 HTML；实际入口是 app/page.tsx，唯一开放子页是 app/settings/page.tsx。README 提及的 planner、history、analytics、语音解析 API 在当前源码中不存在，不作为发布能力。

## 构建与发布

package.json 中的 build 原样保留，实际运行 Next.js webpack 构建。next.config.ts 启用 output=export、trailingSlash，并读取平台提供的 NEXT_PUBLIC_BASE_PATH。发布目录为 out，首页为 index.html，设置页为 settings/index.html。没有业务服务入口。健康路径使用静态首页。

布局改为本机字体回退，避免构建必须联网下载 Google 字体。清单和图标引用使用构建基址。public/sw.js 是未被当前入口注册的历史文件，其旧版页面清单不参与应用启动；本次不新增注册逻辑。

## 导航

components/lesson-integration.tsx 在挂载阶段和链接更新后为已有 Next Link 对应的真实锚点生成 HTML 文件地址，并在捕获阶段阻止 Next 客户端路由处理，保留浏览器默认链接行为。训练、事件绑定和存储代码保持原样。

lib/lesson-identity.ts 的 lessonRoot 根据当前文档保留课件挂载根及可选教师前缀，不硬编码课件 ID。首页即使以无尾斜杠的挂载根打开，也指向同一课件的 settings/index.html；设置页返回同一根下的 index.html。教师共享入口和编码后的班级教师入口采用相同推演，保留各自前缀。构建静态资源仍使用 NEXT_PUBLIC_BASE_PATH，不改变其加载路径。

## 登录与本机数据

实际源码没有账号、教师提交或受保护业务。训练动作、组数和会话继续保存在原 training-simple-v1 浏览器存储中，保持匿名使用；这些记录没有同步到平台，也不新增学生归属或登录拦截。

主动登录入口是 lib/lesson-identity.ts 导出的 requestLessonLogin。未来登录按钮的点击处理器可显式调用 requestLessonLogin()。未来需要身份的操作可调用 const student = requireLessonStudent(); if (!student) return;，登录确认后由用户重新操作，不自动重放提交。

getLessonIdentity() 返回 confirmed 和 student；需要重新确认时调用并等待 refreshLessonIdentity()。组件先监听宿主消息，再异步 GET 当前挂载根下的 _identity。消息必须来自同源父窗口，身份快照按字段值去重；首次快照与身份变化重新确认身份，旧请求通过取消与版本检查丢弃。消息、页面加载及本机记录保存均不触发登录框，不刷新 iframe。身份加载失败不会阻止训练或设置操作。

未来添加按学生提交的业务时，浏览器身份仅供交互，必须由服务端按每次请求的 context.student、context.teacher 校验权限，并在确认后的 context.dataScope.dataRoot 内保存数据，不能相信浏览器提交的用户 ID。

## 预留模型函数

当前入口及其依赖没有模型调用，不启用服务桥接。lib/platform-model.cjs 是独立服务端示例，不被前端导入，不作为 public 静态资源发布，也不在当前流程执行。

未来启用模型业务时须先增加真正的服务端桥接，并将官方 rdfz-runtime/server.cjs 打包进最终服务入口或按实际入口相对路径复制。业务请求内的使用示例：const { completeLessonMessages } = require('./platform-model.cjs'); const content = await completeLessonMessages(runtimeServices, [{ role: 'user', content: '解释训练中的休息原则' }], { maxTokens: 512, signal: request.signal });。runtimeServices 必须来自当前 startLessonApplication 请求，返回值即模型结果 content，不得跨请求缓存或用于已结束请求的后台任务。

## 分析范围

已只读检查入口、组件、构建脚本、Next 配置、本机存储、元数据和全部已知导航。没有安装依赖、运行仓库脚本、实际构建或浏览器测试。导出布局和往返导航结论来自源码及路径推演，交付后仍需执行平台构建验收。
