# 安全策略

## 支持版本

安全修复默认面向最新发布版本。

## 报告漏洞

请不要用公开 issue 报告安全漏洞。

如果你把这个项目发布到自己的 GitHub 账号下，建议发布前开启 GitHub private vulnerability reporting，或者在本文件中填写私密联系方式。

## 数据处理

Codex Path Drop 不上传图片，也不读取图片文件内容。它只会把格式化后的文件路径字符串发送到当前 VS Code terminal，或在用户主动操作时写入剪贴板。
