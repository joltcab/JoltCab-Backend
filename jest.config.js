module.exports = {
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
    testMatch: ['**/test/**/*.test.js'],
    collectCoverageFrom: [
        'app/**/*.js',
        '!app/**/node_modules/**',
        '!app/**/test/**'
    ],
    coverageDirectory: 'coverage',
    verbose: true,
    testTimeout: 10000
};
