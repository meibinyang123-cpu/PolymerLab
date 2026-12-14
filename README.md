# PolymerLab

An offline polymer research toolkit with a Chinese interface. No build step, dependencies or telemetry. [English guide](README.en.md)

直接用浏览器打开 **dist/index.html**。保留同目录的两个 JS 文件。手机可横向查看数据表。示例数据只用于演算。刷新会清空输入，请先导出 Excel。曲线另可导出 2400 × 1500 PNG。

## 用 80 g 样品验证计算

总量 80 g，阻燃剂占整份配方 15%，APP 与成炭剂质量比 2∶1。阻燃剂为 12 g，其中 APP 8 g、成炭剂 4 g。余下 68 g 按 E51∶DDM = 100∶25 分为 54.4 和 13.6 g。固化剂的用量由用户给定，软件不核定当量。

## 各模块的假设

- 合成投料以每摩尔 A 为基准。理论产物质量 = 目标质量 / 收率分数。A 的摩尔数 = 理论产物质量 / (M_A + k × M_B − 脱除质量)。k 是每摩尔 A 所需 B 的摩尔数。只做物料衡算，实际投料另需考虑纯度、端基、转化及工艺。
- 元素质量分数按每个分子或重复单元计算。P、N、CN 分别按 30.974、14.007、26.018 g/mol。N 含氰基氮。配方贡献等于组分质量分数乘以添加分数。
- UL 94 以同厚度、同条件五根试样为一组，比较单次余焰、十次余焰合计、第二次余焰加余辉、引燃棉花及烧至夹具。依据 [UL 公布的垂直燃烧判据](https://www.ul.com/services/combustion-fire-tests-plastics)。无复测与多组认证逻辑，不可作合格证明。
- LOI 对独立结果计算均值、极值与样本标准差。请勿混合不同配方或厚度。
- TGA、DSC 粘贴无表头两列数据，支持逗号、制表符或空格。首列为严格递增温度 °C。TGA 第二列为剩余质量百分数，以首次向下跨越阈值线性插值。DSC 第二列为 W/g，输出全局极值所在温度，不做基线校正、积分或 Tg 识别。

## 开发与复核

dist/core.js 为计算函数，dist/app.js 处理界面、统计、绘图和导出。使用 Node.js 22 或更新版本执行 node --test。见 [贡献说明](CONTRIBUTING.md)。本项目采用 MIT 许可。
