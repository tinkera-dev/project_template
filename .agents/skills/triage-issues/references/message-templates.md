# Message templates

Close and comment wording for triage verdicts. Bodies are in Chinese — user-facing GitHub text follows the repository language policy. Tone follows the `communication-style` skill; never expose the internal label system to reporters.

**stale-close (dead needs-info)**
> 暂时关闭：还缺复现所需的信息，没有这些无法继续排查。如果在当前版本再次遇到，欢迎附上版本号和步骤重新开一个 issue。

**fixed-close**
> 这个问题已由 [commit/PR] 修复，随 [release/下一个版本] 发布。如果在那里仍然出现，评论一下，我会重新打开。

**likely-fixed-close**
> [区域] 已在 [ref]（[release]）中重构，应当覆盖了你描述的情况，先关闭这条。如果问题在 [release] 仍然出现，欢迎带版本号和步骤重新报告。

**not-ours-close**
> 这个问题出在 [依赖 X / 你的配置 / 环境]：[一句机制说明，有上游 issue 时附链接]。在这里关闭，感谢报告。

**duplicate-close**
> 与 #[N] 是同一个问题，关闭这条[: 一句说明这条补充了什么，如有]。请在那条 issue 下跟进。

**decline-close**
> 感谢建议。这条先不做：[一句基于产品方向或维护成本的诚实理由]。

**acceptance (feature decision: yes)**
> 收下这个想法，谢谢。计划的做法是：[批准的范围与形状，含明确的限制和暂不做的事]。[欢迎 PR / 我自己来做]。
