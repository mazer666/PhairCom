# CI Policy
Start only manually via `workflow_dispatch`. No push, PR, schedule, or publishing trigger. First run the [development check](../06-development/GETTING-STARTED.md) locally. The runner may only read repository contents. The documentation check does not test the app, devices, or approvals. Document workflow runs with the commit, output, and result.
