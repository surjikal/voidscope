export default {
  extends: ['@commitlint/config-conventional'],
  ignores: [(commit) => typeof commit === 'string' && /^Apply suggestions?\b/iu.test(commit)],
  rules: {
    'body-max-line-length': [0],
    'header-max-length': [2, 'always', 72],
  },
}
