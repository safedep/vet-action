# SafeDep GitHub Action

> [!WARNING]
>
> This action is deprecated. It runs vet v1, and vet v1 gets security fixes
> only. The vet repository now ships the GitHub Action for vet v2. Move to it
> with the
> [vet v2 GitHub Action guide](https://github.com/safedep/vet/blob/v2/docs/github-action.md)
> and the list in [Move to vet v2](#move-to-vet-v2).
>
> Each release of this action pins one vet v1 version. The `version` input
> accepts only a stable vet v1 version, such as `v1.20.0`.

## Move to vet v2

Replace `uses: safedep/vet-action@v1` with `uses: safedep/vet@<commit SHA>`. The
list maps each input of this action to the vet v2 GitHub Action.

The default gate changes. With no `policy` input, this action uses its bundled
policy, which fails on a critical or high vulnerability, a risky license and low
popularity. The vet v2 action fails by default only on an attack, such as
malware. Set `fail-on: high` to fail on a critical or high finding. It does not
cover the license and popularity rules. Write a rule in a v2 policy, with
`vet policy init .github/vet/policy.yml`, for each one that you need. The v2
action reads the policy at the base commit of a pull request. So merge the
policy in one pull request, and replace the action in a later one.

- `policy`, `policy-v2`: `policy`. The policy format changed. See the
  [v2 release notes](https://github.com/safedep/vet/blob/v2/docs/release-notes/v2.0.0.md).
- `exception-file`: A suppression in the policy file.
- `paranoid`: No input. It set the malware analysis options
  `--malware-trust-tool-result` and `--malware-analysis-min-confidence`, and vet
  v2 removed them.
- `upload-sarif`: `sarif: true` uploads the report to code scanning. The v2
  action uploads no `vet-sarif-report` artifact, so change a step that downloads
  it.
- `add-step-summary`: No input. The v2 action always writes the step summary.
- `enable-comments-proxy`: `comment-proxy`. It is on by default.
- `exclude`: `args` with one `--exclude GLOB` for each pattern, such as
  `args: --exclude test/go.mod --exclude test/package.json`. vet v2 reads a
  comma-separated value as one pattern.
- `trusted-registries`: `plugins.lockfile.options.trusted_registries` in the vet
  config file that the `config` input names.
- `timeout`: No input. vet v2 has no malware analysis timeout.
- `cloud`, `cloud-key`, `cloud-tenant`: `tenant-id`, with `api-key` or the ID
  token of the job. vet v2 does not upload the report to SafeDep Cloud yet.
- `version`: `version`, with a vet v2 version.
- The `report` output (the SARIF path): `sarif: true` uploads the SARIF file.
  The `report` output of the v2 action is the path of the JSON report.

<!-- markdownlint-disable MD033 -->

> Created and maintained by
> <b><a href="https://safedep.io/">https://safedep.io</a></b> with contributions
> from the community 🚀

<!-- markdownlint-enable MD033 -->

![CodeQL Analysis](https://github.com/safedep/vet-action/actions/workflows/codeql-analysis.yml/badge.svg)
![Continue Integration](https://github.com/safedep/vet-action/actions/workflows/ci.yml/badge.svg)
![vet OSS Components](https://github.com/safedep/vet-action/actions/workflows/vet.yml/badge.svg)

GitHub Action for integrating [vet](https://github.com/safedep/vet) in your
workflow. Provides active protection against vulnerable, outdated, unpopular and
malicious OSS dependencies using policy as code based guardrails.

![Example Screenshot](./docs/assets/vet-action-malysis-1.png)

## Usage

> Follow [setup instructions](#setup-instructions) for step by step guide on how
> to integrate `vet` in your GitHub repository with customizable policies

### Quick Start

> Follow _quickstart_ if you want to integrate `vet` as a step in your existing
> GitHub actions workflow. Look at [Setup Instructions](#setup-instructions) for
> step by step guide on how to integrate `vet` in your GitHub repository

TLDR; add this GitHub Action to vet your changed dependencies during pull
request.

```yaml
- name: Run vet
  id: vet
  uses: safedep/vet-action@v1
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    # Enable comments proxy server for public repositories
    # where GitHub Action jobs are run from forked repositories
    #enable-comments-proxy: true
```

**Note:** `vet-action` requires the following job or workflow permissions to be
able to add comments on the pull request:

```yaml
permissions:
  contents: read
  pull-requests: write
  issues: write
```

The output of `vet-action` is a
[SARIF](https://docs.oasis-open.org/sarif/sarif/v2.1.0/sarif-v2.1.0.html) report
that can be uploaded to GitHub Code Scanning

> **Note**: `upload-sarif` action requires GitHub Code Scanning to be enabled.
> This is available for public repositories and for private repositories with
> GitHub Advanced Security enabled.

```yaml
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: ${{ steps.vet.outputs.report }}
    category: vet
```

**Note:** Uploading SARIF report to GitHub Code Scanning requires the following
job or workflow permissions to upload the SARIF report:

```yaml
permissions:
  security-events: write
```

### Setup Instructions

> Follow this instruction to integrate `vet` as a GitHub action in your GitHub
> repository

- Go to the root directory of your GitHub repository
- Create the workflow and policy directory

```bash
mkdir -p .github/workflows .github/vet
```

- Download the policy file into the policy directory

```bash
curl -o .github/vet/policy.yml -L https://raw.githubusercontent.com/safedep/vet-action/main/example/policy.yml
```

- Download `vet` GitHub Action workflow

```bash
curl -o .github/workflows/vet-ci.yml -L https://raw.githubusercontent.com/safedep/vet-action/main/example/vet-ci.yml
```

- Review the policy file in `.github/vet/policy.yml` and edit as required
- Push / PR your changes into the repository

## Cloud Mode

<!-- markdownlint-disable MD013 -->

`vet-action` provides integration with
[SafeDep Cloud](https://docs.safedep.io/cloud). By leveraging SafeDep Cloud,
`vet` and `vet-action` provides additional services such as
[Malicious Package Analysis](https://docs.safedep.io/cloud/malware-analysis).

**Note:** SafeDep Cloud integration is disabled by default.

<!-- markdownlint-enable MD013 -->

To use SafeDep Cloud integration, you need

- SafeDep Cloud Tenant Domain (e.g. `default-team.example-org.safedep.io`)
- SafeDep Cloud API Key (e.g. `sfd_01234567890abcdefghijk`)

Refer to [SafeDep Cloud Quickstart](https://docs.safedep.io/cloud/quickstart)
guide on getting the required information for activating cloud integration.

## Configuration

`vet-action` accepts following additional configuration for customizing how
`vet` is invoked during scan

<!-- markdownlint-disable MD013 -->

| GitHub Action Input     | Example Value                         | Notes                                                                                  |
| ----------------------- | ------------------------------------- | -------------------------------------------------------------------------------------- |
| `policy`                | `data/policy.yml`                     | Path to `vet` YAML policy file (filter suite)                                          |
| `policy-v2`             | `data/policy-v2.yml`                  | Path to `vet` YAML policy-v2 file (filter suite v2)                                    |
| `exception-file`        | `config/exceptions.yml`               | Path to `vet` exception YAML file                                                      |
| `trusted-registries`    | `https://r1.org, https://r2.org`      | `,` separated string of registry base URLs                                             |
| `timeout`               | `300`                                 | Max time in seconds to wait for external services                                      |
| `cloud`                 | `true`                                | Enable integration with SafeDep Cloud                                                  |
| `cloud-tenant`          | `default-team.example-org.safedep.io` | SafeDep Cloud Tenant Domain                                                            |
| `cloud-key`             | `sfd_xxxx`                            | SafeDep Cloud API Key                                                                  |
| `upload-sarif`          | `true`                                | Upload SARIF report as artifact on push                                                |
| `add-step-summary`      | `true`                                | Add job step summary report on push                                                    |
| `enable-comments-proxy` | `false`                               | Enable Comments Proxy Server to create comments on GitHub PRs                          |
| `paranoid`              | `false`                               | Enable paranoid mode to fail PR workflow on any risk                                   |
| `exclude`               | `test/go.mod, test/package.json`      | Comma separated list of _"repository relative path patterns"_ to exclude from the scan |

- Refer to [vet policy as code](https://docs.safedep.io/advanced/policy-as-code)
  for details on `policy` format
- Refer to [vet exceptions](https://docs.safedep.io/advanced/exceptions) for
details on `exception-file` format
<!-- markdownlint-enable MD013 -->

### Comments Proxy Server

The `enable-comments-proxy` configuration can be used to enable Comments Proxy
Server to create comments on GitHub PRs. This is required when the action is
invoked in a PR from a forked repository due to limitation on `$GITHUB_TOKEN`.
See [ghcp](https://github.com/safedep/ghcp) for more details.

**SECURITY NOTE**: Comments proxy uses `$GITHUB_TOKEN` for authentication to
verify the request is from a GitHub Actions workflow associated with the
repository. When enable, `vet-action` will call Comments Proxy Server with
`$GITHUB_TOKEN` available in the workflow. This will be used _ONLY_ when
`vet-action` fails to call GitHub API due to the limitation on `$GITHUB_TOKEN`.

### Trusted Registries

The `trusted-registries` configuration can be used to add specific registry URLs
into allow list while checking for lockfile inconsistencies. Example:

```yaml
trusted-registries: |
  https://registry.npmjs.org/strip-ansi
  https://registry.npmjs.org/string-width
  https://private.self-hosted.local
```

## Support

- Raise issues related to GitHub Action at
  [https://github.com/safedep/vet-action/issues](https://github.com/safedep/vet-action/issues)
- Raise issues related to `vet` tool at
  [https://github.com/safedep/vet/issues](https://github.com/safedep/vet/issues)

## Development

Refer to [development documentation](docs/development.md)
