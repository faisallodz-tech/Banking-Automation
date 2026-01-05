# Banking Test Automation Project

This is my test automation solution for the online banking fund transfer feature assignment.

## What I Built

- API tests using Playwright's request context
- UI tests with Page Object Model pattern
- Custom fixtures for reusable components
- Test data factory with builder pattern
- Mock API server to simulate backend

## Setup

Need Node.js 18 or higher installed.
```bash
npm install
npx playwright install
```

## Running Tests

First, start the mock API server (keep it running):
```bash
node mock-api-server.js
```

Then in a new terminal, run the tests:
```bash
npm test
```

Or run specific test suites:
```bash
npm run test:api    # API tests only
npm run test:ui     # UI tests only
npm run test:ui-mode    # Interactive mode
```

## Project Structure
```
├── fixtures/          # Custom test fixtures and helpers
├── pages/            # Page objects
├── test-data/        # Test data builders
├── tests/
│   ├── api/          # API test suite
│   └── ui/           # UI test suite
├── types/            # TypeScript interfaces
├── utils/            # Helper utilities
└── fund-transfer.html    # The page being tested
```

## Tech Choices

**TypeScript with strict mode** - Caught a lot of potential bugs early

**Custom fixtures** - Reduced boilerplate significantly. Each test is cleaner and easier to read.

**Builder pattern for test data** - Makes it easy to create test scenarios without repeating code everywhere.

**Mock API server** - Since the assignment provided mock endpoints, I created an Express server to simulate them so the API tests actually run as https://api.example.com/banking was not available.

## Notes

- All tests passed (32+ tests across API and UI)
- TypeScript strict mode is enabled (no any types used)
- Tests run in parallel by default
- HTML report generated automatically

Time spent: Around 4 hours...