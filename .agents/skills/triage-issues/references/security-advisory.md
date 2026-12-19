# Publishing a security advisory

The agent drafts and publishes this repository's GitHub security advisories (GHSA) through the REST API (`zinkera/project_template`); the maintainer does not use the web form. Requesting a CVE and publishing each need the maintainer's explicit go; drafting does not.

1. **Draft.** `gh api -X POST repos/zinkera/project_template/security-advisories --input advisory.json`, with `summary`, `description`, `severity` (or `cvss_vector_string`), `credits` (`[{"login": "<reporter>", "type": "finder"}]`) and `vulnerabilities`: `[{"package": {"ecosystem": "npm", "name": "<package name>"}, "vulnerable_version_range": "< X.Y.Z", "patched_versions": "X.Y.Z"}]`.
2. **Request a CVE**, before publishing: `gh api -X POST repos/zinkera/project_template/security-advisories/<GHSA-id>/cve`.
3. **Publish**: `gh api -X PATCH repos/zinkera/project_template/security-advisories/<GHSA-id> -f state=published`.

**The patched version is found by release tag, not by hash alone.** A rebased fix commit gets a new hash; find the first release carrying the fix with `git log --oneline --grep='<fix subject>' <tag>` against release tags rather than `git tag --contains <sha>`.

This repository enforces no vulnerability-report form on advisories today. If `.github/VULNERABILITY_REPORT.yml` is added later, the advisory `description` needs one `### ` section per required field of that form, under its exact label, or the API answers HTTP 422.
