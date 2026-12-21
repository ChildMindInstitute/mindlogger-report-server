// sanitize-html depends on ESM-only htmlparser2 so transform it to CommonJS
const esmPackages = ['dom-serializer', 'domelementtype', 'domhandler', 'domutils', 'entities', 'htmlparser2']

/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.ts$': 'ts-jest',
    '^.+\\.js$': ['ts-jest', { tsconfig: { allowJs: true } }],
  },
  transformIgnorePatterns: [`/node_modules/(?!(${esmPackages.join('|')})/)`],
}
