# CI Policy

## Checks of the repository

Start only manually via `workflow_dispatch`. No push, PR, schedule, or publishing trigger. First run the [development check](../06-development/GETTING-STARTED.md) locally. The runner may only read repository contents. The documentation check does not test the app, devices, or approvals. Document workflow runs with the commit, output, and result.

## Publication of the public demo

One workflow publishes: `.github/workflows/public-demo.yml` starts on every push to `main` and on a manual start. It is the only workflow with a trigger that writes anything outside the repository.

The job reads the repository secret `CLOUDFLARE_API_TOKEN` in the environment of the deploy step and nowhere else, and never prints its value. The token may only edit the Worker `phaircom-preview` of the free plan and expires on 6 March 2027. The job publishes the synthetic demo bundle of the commit and nothing else: no data of the repository, no personal data, no result of a test, no other Worker, no account setting and no paid option. The workflow never starts for a pull request, so a change that nobody reviewed never sees the token.

Every publication is recorded with the commit, the output and the result. The live page is checked afterwards and the commit it names is written down in the [evidence records](../05-quality/EVIDENCE-RECORDS.md).
