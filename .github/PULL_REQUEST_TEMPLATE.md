## Summary

Closes #<issue-number>

<!--
One or two sentences describing what this PR does and why. The linked issue
carries the detailed context — don't repeat it here.
-->

## Test plan

<!--
Check items off (`[x]`) as you verify them. Reviewers track progress via this list.
Remove items that don't apply to your PR.
-->

- [ ] `npm run lint` passes
- [ ] `npm run build` produces a clean `dist/copia-dark.user.css`
- [ ] `npm run verify` passes locally (mirrors CI)
- [ ] If `src/` changed: `dist/copia-dark.user.css` is regenerated and committed in this PR
- [ ] If palette changed: source of truth is `references/copia-design-tokens.json`; `src/_palette.css` regenerated
- [ ] If new selectors targeted: verified live in Stylus against `app.copia.io`
- [ ] If visual change: before/after screenshots attached below (proprietary content redacted)
- [ ] CHANGELOG.md updated under `## [Unreleased]`
- [ ] WCAG AA contrast preserved (or improved) on affected text

## Visual evidence

<!--
For visual changes, drag-drop before/after screenshots here. Redact any
proprietary content (vendor names, real project paths, PLC code, etc.).
-->
