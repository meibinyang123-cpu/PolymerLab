# 参与维护 / Contributing

请使用可公开的模拟数据复现问题，写明模块、版本、输入及单位、预期结果、实际结果和计算依据。避免提交未公开实验数据或个人信息。

Use synthetic examples. Include module, version, units, expected and observed results and a reference. For calculation changes add a boundary test in core.test.js, run node --test and node --check dist/app.js, and update both guides. Check the exported workbook against a hand calculation. Keep changes focused and dependency free.

维护者应复现问题、审阅改动、记录验证结果，发布新版时注明公式或判据变化及受影响版本。
