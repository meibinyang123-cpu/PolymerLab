# PolymerLab 0.1.0

Open dist/index.html in a modern browser with both JavaScript files beside it. All inputs remain in memory. Export an XLSX before refreshing. The interface is in simplified Chinese. [中文说明](README.md)

| Tab | Use and limits |
| --- | --- |
| 环氧配方 | Split a batch by total additive wt%, APP to char former mass ratio and DDM parts per 100 E51. The 80 g example gives 54.4, 13.6, 8 and 4 g respectively for E51, DDM, APP and char former. |
| 合成投料 | Divide target dry mass by yield fraction, then by M(A) + k M(B) − total loss per mole of A. Ignores end groups and impurities. |
| 元素含量 | Mass fractions for P, total N and CN, including their formulation contributions. CN nitrogen overlaps total N. |
| UL 94 | Screen one set of five specimens against [UL vertical criteria](https://www.ul.com/services/combustion-fire-tests-plastics). No conditioning, retest logic or certification. |
| LOI | Mean, sample standard deviation and range of independent LOI results. |
| TGA | Paste rising temperature in °C and normalized remaining mass in %. Linear interpolation at 95% and 90% remaining. |
| DSC | Paste rising temperature in °C and heat flow in W/g. Reports global extrema including endpoints, without baseline or peak assignment. |

Use two numeric columns without headers, separated by spaces, tabs or commas. Export plots as PNG. All examples are illustrative. Independently verify results before use. Run node --test with Node 22+. MIT licensed.
