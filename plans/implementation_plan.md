# Yandex Metrika n8n Node Implementation Plan

## Project Overview
Create an n8n community node for Yandex Metrika API integration with OAuth2 authentication and JSON data retrieval.

## Requirements Clarified
- **Authentication**: OAuth2 credentials in n8n
- **Operations**: Regular action node (not trigger)
- **Data Format**: Raw JSON from Yandex Metrika API
- **Scope**: Minimal viable version with core features
- **Test Token**: `y0__xCb6fzJARi3sDkgpK_IgBQXpi8qTCdTn1UA1drcImWJXV77Bw`

## API Endpoints to Implement

### 1. Management API
- **GET** `/management/v1/counters` - List all counters
- **GET** `/management/v1/counter/{counterId}` - Get counter details

### 2. Statistics API
- **GET** `/stat/v1/data` - Get statistics data
  - Parameters: `ids`, `metrics`, `dimensions`, `date1`, `date2`, `filters`, etc.

## Project Structure
```
n8n-nodes-yandexmetrika/
├── nodes/
│   └── YandexMetrika/
│       ├── YandexMetrika.node.ts      # Main node implementation
│       ├── GenericFunctions.ts        # API helper functions
│       └── types.ts                   # TypeScript interfaces
├── credentials/
│   └── YandexMetrikaOAuth2Api.credentials.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Implementation Steps

### Step 1: Create package.json
```json
{
  "name": "n8n-nodes-yandexmetrika",
  "version": "0.1.0",
  "description": "Yandex Metrika API integration for n8n",
  "license": "MIT",
  "keywords": ["n8n", "yandex", "metrika", "analytics"],
  "main": "index.js",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "n8n": {
    "n8nNodesApiVersion": 1,
    "credentials": ["dist/credentials/YandexMetrikaOAuth2Api.credentials.js"],
    "nodes": ["dist/nodes/YandexMetrika/YandexMetrika.node.js"]
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "n8n-workflow": "^1.0.0",
    "typescript": "^5.0.0"
  },
  "dependencies": {
    "n8n-workflow": "^1.0.0"
  }
}
```

### Step 2: Create tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "declaration": true,
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["nodes/**/*", "credentials/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Step 3: Create OAuth2 Credentials
File: `credentials/YandexMetrikaOAuth2Api.credentials.ts`

**Configuration:**
- **Authorization URL**: `https://oauth.yandex.com/authorize`
- **Access Token URL**: `https://oauth.yandex.com/token`
- **Scope**: `metrika:read` (for MVP)
- **Auth URI Query Parameters**: `response_type=code`

### Step 4: Create Generic Functions
File: `nodes/YandexMetrika/GenericFunctions.ts`

Key functions:
- `yandexMetrikaApiRequest()` - Main API request handler
- `yandexMetrikaApiRequestAllItems()` - For pagination
- Error handling for Yandex Metrika API errors

### Step 5: Create Main Node Class
File: `nodes/YandexMetrika/YandexMetrika.node.ts`

**Node Properties:**
- **Display Name**: Yandex Metrika
- **Name**: yandexMetrika
- **Icon**: Yandex Metrika logo (base64 or file)
- **Description**: Access Yandex Metrika API
- **Group**: ["transform"]
- **Version**: 1

**Operations:**
1. **Counter** (resource)
   - **Get All** (operation) - GET /management/v1/counters
   - **Get** (operation) - GET /management/v1/counter/{id}

2. **Report** (resource)
   - **Get** (operation) - GET /stat/v1/data
     - Parameters: counterId, metrics, dimensions, date range, filters

### Step 6: Type Definitions
File: `nodes/YandexMetrika/types.ts`

```typescript
export interface ICounter {
  id: number;
  status: string;
  name: string;
  site: string;
  type: string;
  favorite: boolean;
  permission: string;
}

export interface IReportData {
  query: any;
  data: any[];
  total_rows: number;
  total_rows_rounded: boolean;
  sampled: boolean;
  sample_share: number;
  sample_size: number;
  sample_space: number;
  data_lag: number;
  totals: any[];
  min: any[];
  max: any[];
}
```

## API Implementation Details

### Authentication
```typescript
// In GenericFunctions.ts
const credentials = await this.getCredentials('yandexMetrikaOAuth2Api');
const options: OptionsWithUri = {
  headers: {
    'Authorization': `OAuth ${credentials.accessToken}`,
    'Content-Type': 'application/x-yametrika+json',
  },
  uri: `https://api-metrika.yandex.net${endpoint}`,
  json: true,
};
```

### Counter Operations
**Get All Counters:**
```typescript
// GET /management/v1/counters
const response = await yandexMetrikaApiRequest.call(this, 'GET', '/management/v1/counters');
return response.counters;
```

**Get Counter by ID:**
```typescript
// GET /management/v1/counter/{counterId}
const counterId = this.getNodeParameter('counterId', i) as string;
const response = await yandexMetrikaApiRequest.call(this, 'GET', `/management/v1/counter/${counterId}`);
return response.counter;
```

### Statistics Operations
**Get Report Data:**
```typescript
// GET /stat/v1/data
const qs: IDataObject = {};
qs.ids = this.getNodeParameter('counterId', i) as string;
qs.metrics = (this.getNodeParameter('metrics', i) as string[]).join(',');

const dimensions = this.getNodeParameter('dimensions', i) as string[];
if (dimensions && dimensions.length > 0) {
  qs.dimensions = dimensions.join(',');
}

qs.date1 = this.getNodeParameter('startDate', i) as string;
qs.date2 = this.getNodeParameter('endDate', i) as string;

const response = await yandexMetrikaApiRequest.call(this, 'GET', '/stat/v1/data', {}, qs);
return response;
```

## Testing Strategy

1. **OAuth Flow Test**: Use provided test token
2. **Counter Operations**: List counters and get specific counter
3. **Statistics Retrieval**: Test with various metrics and dimensions
4. **Error Handling**: Test invalid tokens, wrong counter IDs

## Documentation

### README.md sections:
1. Installation
2. Authentication setup
3. Available operations
4. Usage examples
5. Yandex OAuth app creation guide

### Node descriptions:
- Clear parameter descriptions
- Help text for each field
- Example values where applicable

## MVP Features Priority

**Must Have:**
- OAuth2 authentication
- Get all counters
- Get counter by ID
- Get statistics with basic parameters (metrics, dimensions, date range)

**Nice to Have (for future versions):**
- Pagination support
- Advanced filtering
- Goal management
- Segment management
- Data import operations

## Next Steps

1. Switch to Code mode to begin implementation
2. Create project structure and configuration files
3. Implement OAuth2 credentials
4. Build core API functions
5. Create node with basic operations
6. Test with provided OAuth token
7. Create documentation

The plan is ready for implementation. All requirements are clarified and the structure is defined for a minimal viable version.