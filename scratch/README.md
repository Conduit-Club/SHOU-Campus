# 临时 Python 脚本

在这里存放一次性采样、检查和数据整理脚本。Pixi 提供 Python 3.13 和 Pillow，目录中的其他文件默认由 Git 忽略。

在项目根目录执行 `pixi run python scratch/example.py`，或用 `pixi run scratch` 进入解释器。临时脚本用到的输入请也留在这里。不会被 Vite 放进站点。

长期使用的工具请迁移到 `tools/`，补充说明和相应的 Pixi 任务。修改模型数据后按 [开发说明](../docs/DEVELOPMENT.md) 生成 GLB。
