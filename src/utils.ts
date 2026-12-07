import path from 'node:path'

// eslint-disable-next-line no-shadow
export enum VetPolicyVersion {
  V1 = 'v1',
  V2 = 'v2'
}

export function getDefaultVetPolicyFilePath(): string {
  const currentFilePath = __filename
  const policyFilePath = path.join(path.dirname(currentFilePath), 'policy.yml')

  return policyFilePath
}

export function supportedLockfiles(): string[] {
  return [
    'Gemfile.lock',
    'package-lock.json',
    'yarn.lock',
    'Pipfile.lock',
    'poetry.lock',
    'go.mod',
    'pom.xml',
    'gradle.lockfile',
    'requirements.txt',
    'pnpm-lock.yaml',
    'uv.lock',
    'Cargo.lock'
  ]
}

export function getTempFilePath(): string {
  const tempDir = process.env.RUNNER_TEMP as string
  return path.join(tempDir, `vet-tmp-${Math.random().toString(36)}`)
}

export function isGithubRunnerDebug(): boolean {
  return (process.env.RUNNER_DEBUG ?? 'false') !== 'false'
}

export function isFilePathMatches(filePath: string, pattern: string): boolean {
  return path.matchesGlob(filePath, pattern)
}

// vet v2 removed the scan flags that this action passes. A new vet v1
// release needs a change here and a release of this action.
export const pinnedVetVersion = 'v1.20.0'

export const deprecationNotice =
  'safedep/vet-action is deprecated. It runs vet v1, which gets security fixes only. ' +
  'Move to the vet v2 GitHub Action: https://github.com/safedep/vet/blob/v2/docs/github-action.md'

export function resolveVetVersion(input: string): string {
  if (input.length === 0) {
    return pinnedVetVersion
  }

  const version = input.startsWith('v') ? input : `v${input}`
  if (!/^v1\.\d+\.\d+$/.test(version)) {
    throw new Error(
      `safedep/vet-action runs vet v1 only, and the version input is ${input}. ` +
        'Remove the input, or set a v1 version such as ' +
        `${pinnedVetVersion}. For vet v2, use the GitHub Action in safedep/vet.`
    )
  }

  return version
}
