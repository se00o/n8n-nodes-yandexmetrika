# n8n-nodes-yandexmetrika

Yandex Metrika API integration for n8n workflow automation platform.

## Features

- **OAuth2 Authentication** - Secure authentication with Yandex OAuth
- **Counter Management** - List and retrieve counter information
- **Statistics Reports** - Get detailed analytics data in JSON format
- **Flexible Queries** - Support for metrics, dimensions, filters, and date ranges

## Installation

### In n8n Community Node

1. Go to **Settings** > **Community Nodes** in n8n
2. Click **Install**
3. Enter `n8n-nodes-yandexmetrika`
4. Click **Install** to add the node

### Manual Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/n8n-nodes-yandexmetrika.git
cd n8n-nodes-yandexmetrika

# Install dependencies
npm install

# Build the node
npm run build

# Link to n8n (in n8n directory)
npm link /path/to/n8n-nodes-yandexmetrika
```

## Authentication Setup

### Create Yandex OAuth App

1. Go to [Yandex OAuth](https://oauth.yandex.com/)
2. Click **Create app**
3. Fill in the details:
   - **App name**: n8n Yandex Metrika Integration
   - **Description**: Integration with n8n workflow automation
   - **Platforms**: Web services
4. Set **Callback URL**: `http://localhost:5678/rest/oauth2-credential/callback` (or your n8n URL)
5. Select permissions:
   - `metrika:read` - Read statistics and counter data
   - `metrika:write` - Write data (if needed)
6. Save and copy the **Client ID** and **Client Secret**

### Configure n8n Credentials

1. In n8n, go to **Credentials**
2. Click **New**
3. Search for **Yandex Metrika OAuth2 API**
4. Fill in:
   - **Client ID**: From your Yandex OAuth app
   - **Client Secret**: From your Yandex OAuth app
5. Click **Connect** to authorize

## Usage

### Counter Operations

#### Get All Counters

Returns a list of all Yandex Metrika counters accessible to the authenticated user.

**Parameters:**
- **Return All**: Toggle to return all counters or limit the results
- **Limit**: Maximum number of counters to return (if not returning all)

**Output:** Array of counter objects with details like ID, name, site URL, status, etc.

#### Get Counter

Retrieves detailed information about a specific counter.

**Parameters:**
- **Counter ID**: Select from list or enter manually

**Output:** Counter object with full details including code options, permissions, and settings.

### Report Operations

#### Get Report

Retrieves statistics data for a counter with flexible querying options.

**Parameters:**
- **Counter ID**: Select from list or enter manually
- **Metrics**: Select one or more metrics (visits, pageviews, users, etc.)
- **Dimensions**: Group data by dimensions (date, source, country, etc.)
- **Start Date**: Beginning of the reporting period
- **End Date**: End of the reporting period
- **Filters**: Apply filters using Yandex Metrika syntax (optional)
- **Sort**: Sort order for results (optional)
- **Limit**: Maximum number of rows to return

**Output:** JSON object with query parameters and data array containing dimensions and metrics.

### Example Workflows

#### Get Daily Visits

```
Yandex Metrika:
- Resource: Report
- Operation: Get
- Counter ID: [Your Counter]
- Metrics: [Visits]
- Dimensions: [Date]
- Start Date: 2024-01-01
- End Date: 2024-01-31
```

#### Get Traffic Sources

```
Yandex Metrika:
- Resource: Report
- Operation: Get
- Counter ID: [Your Counter]
- Metrics: [Visits, Users]
- Dimensions: [Source, Medium]
- Start Date: 2024-01-01
- End Date: 2024-01-31
```

#### Get Counter List

```
Yandex Metrika:
- Resource: Counter
- Operation: Get All
- Return All: true
```

## Available Metrics

- `ym:s:visits` - Number of visits
- `ym:s:users` - Number of users
- `ym:s:newUsers` - Number of new users
- `ym:pv:pageviews` - Number of pageviews
- `ym:s:bounceRate` - Bounce rate
- `ym:s:pageDepth` - Page depth
- `ym:s:avgSessionDuration` - Average session duration
- `ym:s:goalConversions` - Goal conversions
- `ym:s:goalConversionRate` - Goal conversion rate
- `ym:s:ecommerceRevenue` - E-commerce revenue
- `ym:s:ecommercePurchases` - Number of purchases
- `ym:s:ecommercePurchaseQuantity` - Purchase quantity

## Available Dimensions

- `ym:s:date` - Date
- `ym:s:week` - Week
- `ym:s:month` - Month
- `ym:s:hour` - Hour
- `ym:s:referer` - Referer
- `ym:s:<attribution>Source` - Traffic source
- `ym:s:<attribution>Medium` - Traffic medium
- `ym:s:deviceCategory` - Device category
- `ym:s:operatingSystemRoot` - OS family
- `ym:s:browser` - Browser
- `ym:s:country` - Country
- `ym:s:region` - Region
- `ym:s:city` - City
- `ym:pv:URL` - Page URL
- `ym:s:ageInterval` - Age interval
- `ym:s:gender` - Gender

## Filter Syntax

Use Yandex Metrika filter syntax:

- `ym:s:trafficSource=='organic'` - Organic traffic only
- `ym:s:deviceCategory=='mobile'` - Mobile devices only
- `ym:s:country=='Russia'` - Visitors from Russia only
- `ym:s:pageDepth>=3` - Sessions with 3+ pages

Combine filters with `AND` or `OR`:
- `ym:s:deviceCategory=='mobile' AND ym:s:country=='Russia'`

## Error Handling

The node includes comprehensive error handling:

- **Authentication errors**: Invalid or expired OAuth tokens
- **API errors**: Rate limits, invalid parameters, counter access issues
- **Network errors**: Connection timeouts and server errors

Use n8n's "Continue On Fail" option to handle errors gracefully in your workflows.

## Development

### Build

```bash
npm run build
```

### Watch Mode

```bash
npm run dev
```

### Lint

```bash
npm run lint
npm run lintfix
```

## API Reference

This node uses the official Yandex Metrika API:
- [Management API](https://yandex.com/dev/metrika/doc/api2/management/)
- [Statistics API](https://yandex.com/dev/metrika/doc/api2/statistics/)

## Limitations

- Rate limits apply according to Yandex Metrika API quotas
- Maximum 100,000 rows per report
- Data freshness depends on Yandex Metrika processing time

## Support

For issues and feature requests, please use the GitHub issue tracker.

## License

MIT

## Changelog

### Version 0.1.0

- Initial release
- OAuth2 authentication
- Counter operations (get, getAll)
- Report operations (get statistics)
- Support for metrics, dimensions, filters, and date ranges
