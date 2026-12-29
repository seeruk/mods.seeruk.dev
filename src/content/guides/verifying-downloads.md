---
title: Verifying Downloads
description: Check SHA-256 checksums and GitHub Actions build attestations for any downloaded JAR, binary, or container image.
order: 2
category: Security
---

Every release of Seer's Mod Bundle and Scry is built on GitHub Actions and published with three layers of verification:

- **Immutable releases:** Enabled on both repositories, so once a release is published, its tag and attached files cannot be altered or replaced.
- **GitHub build attestations:** Proves the file (or container image) was genuinely built by that repository's release workflow from its tagged commit, allowing you to check the source that produced that release.
- **`SHA256SUMS`:** Confirms your downloaded file matches the exact checksum produced during the release build.

## Checking SHA-256 checksums

For a simple, and often readily available method of verifying your downloaded releases, you can check the SHA-256 checksums against the `SHA256SUMS` file. Each mod page's **Verify JAR** box also shows a quick checksum preview, though it is best to use `SHA256SUMS` directly from the GitHub Release as the source of truth.

Download `SHA256SUMS` from the same GitHub Release into the folder containing your downloaded files, then run:

### Linux

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

### macOS

```bash
shasum -a 256 -c SHA256SUMS --ignore-missing
```

### Windows (PowerShell)

```powershell
Get-FileHash .\seers-afk-0.2.3+26.4.jar -Algorithm SHA256
```

Compare the printed hash with the matching line in `SHA256SUMS`.

## Verifying GitHub build attestations

Install the [GitHub CLI](https://cli.github.com/) (`gh`), then run `gh attestation verify` against any downloaded file. Each mod page's **Verify JAR** box and the [Download Builder](/downloads/) can copy these exact commands for you.

### Bundle mods (`seeruk/bundle`)

```bash
gh attestation verify seers-afk-0.2.3+26.4.jar \
  --repo seeruk/bundle \
  --signer-workflow seeruk/bundle/.github/workflows/release.yml
```

### Scry connector (`seeruk/scry`)

```bash
gh attestation verify scry-fabric-0.1.7+26.4.jar \
  --repo seeruk/scry \
  --signer-workflow seeruk/scry/.github/workflows/release.yml
```

### Scry container image (`ghcr.io/seeruk/scry`)

```bash
gh attestation verify oci://ghcr.io/seeruk/scry:0.1.7 \
  --repo seeruk/scry \
  --signer-workflow seeruk/scry/.github/workflows/release.yml
```

If verification succeeds, `gh` prints `Verification succeeded!` along with the workflow path and commit SHA that produced the artifact.
