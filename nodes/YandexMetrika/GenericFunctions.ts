import { OptionsWithUri } from 'request';
import {
	IDataObject,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodeListSearchResult,
	INodeProperties,
	INodePropertyOptions,
	JsonObject,
	NodeApiError,
	NodeOperationError,
} from 'n8n-workflow';

import { ICounter } from './types';

/**
 * Make an API request to Yandex Metrika
 */
export async function yandexMetrikaApiRequest(
	this: ILoadOptionsFunctions | IExecuteFunctions,
	method: string,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
	uri?: string,
	option: IDataObject = {},
): Promise<any> {
	const credentials = await this.getCredentials('yandexMetrikaOAuth2Api');

	if (!credentials) {
		throw new NodeOperationError(this.getNode(), 'No credentials returned!');
	}

	const options: OptionsWithUri = {
		headers: {
			'Authorization': `OAuth ${credentials.accessToken}`,
			'Content-Type': 'application/x-yametrika+json',
			'Accept': 'application/json',
		},
		method,
		body,
		qs,
		uri: uri || `https://api-metrika.yandex.net${endpoint}`,
		json: true,
		...option,
	};

	try {
		return await this.helpers.request(options);
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}

/**
 * Make an API request to Yandex Metrika and return all items (handle pagination)
 */
export async function yandexMetrikaApiRequestAllItems(
	this: IExecuteFunctions,
	method: string,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<any> {
	const returnData: IDataObject[] = [];

	let responseData;
	let offset = 0;
	const limit = 1000;

	qs.limit = limit;

	do {
		qs.offset = offset;
		responseData = await yandexMetrikaApiRequest.call(this, method, endpoint, body, qs);
		if (responseData && Array.isArray(responseData)) {
			returnData.push(...responseData);
		} else if (responseData && typeof responseData === 'object') {
			if (responseData.rows && Array.isArray(responseData.rows)) {
				returnData.push(...responseData.rows);
			} else if (responseData.counters && Array.isArray(responseData.counters)) {
				returnData.push(...responseData.counters);
			} else {
				returnData.push(responseData);
			}
		}
		offset += limit;
	} while (
		responseData &&
		responseData.rows &&
		responseData.rows.length === limit
	);

	return returnData;
}

/**
 * Load counters for dropdown selection
 */
export async function loadCounters(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const returnData: INodePropertyOptions[] = [];

	try {
		const response = await yandexMetrikaApiRequest.call(
			this,
			'GET',
			'/management/v1/counters',
		);

		if (response.counters && Array.isArray(response.counters)) {
			response.counters.forEach((counter: ICounter) => {
				returnData.push({
					name: `${counter.name} (${counter.id})`,
					value: counter.id.toString(),
					description: counter.site || '',
				});
			});
		}
	} catch (error) {
		// If loading counters fails, return empty list
		console.error('Error loading counters:', error);
	}

	return returnData;
}

/**
 * Search counters
 */
export async function searchCounters(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const returnData: INodePropertyOptions[] = [];

	try {
		const response = await yandexMetrikaApiRequest.call(
			this,
			'GET',
			'/management/v1/counters',
		);

		if (response.counters && Array.isArray(response.counters)) {
			let counters = response.counters;

			// Filter counters if search filter provided
			if (filter) {
				const filterLower = filter.toLowerCase();
				counters = counters.filter(
					(counter) =>
						counter.name.toLowerCase().includes(filterLower) ||
						counter.id.toString().includes(filter) ||
						(counter.site && counter.site.toLowerCase().includes(filterLower)),
				);
			}

			counters.forEach((counter: ICounter) => {
				returnData.push({
					name: `${counter.name} (${counter.id})`,
					value: counter.id.toString(),
					description: counter.site || '',
				});
			});
		}
	} catch (error) {
		console.error('Error searching counters:', error);
	}

	return {
		results: returnData,
	};
}

/**
 * Get metrics list
 */
export function getMetrics(): INodePropertyOptions[] {
	return [
		{ name: 'Visits', value: 'ym:s:visits' },
		{ name: 'Pageviews', value: 'ym:pv:pageviews' },
		{ name: 'Users', value: 'ym:s:users' },
		{ name: 'New Users', value: 'ym:s:newUsers' },
		{ name: 'Bounce Rate', value: 'ym:s:bounceRate' },
		{ name: 'Page Depth', value: 'ym:s:pageDepth' },
		{ name: 'Avg Session Duration', value: 'ym:s:avgSessionDuration' },
		{ name: 'Goal Conversions', value: 'ym:s:goalConversions' },
		{ name: 'Goal Conversion Rate', value: 'ym:s:goalConversionRate' },
		{ name: 'Revenue', value: 'ym:s:ecommerceRevenue' },
		{ name: 'Purchases', value: 'ym:s:ecommercePurchases' },
		{ name: 'Purchase Quantity', value: 'ym:s:ecommercePurchaseQuantity' },
	];
}

/**
 * Get dimensions list
 */
export function getDimensions(): INodePropertyOptions[] {
	return [
		{ name: 'Date', value: 'ym:s:date' },
		{ name: 'Week', value: 'ym:s:week' },
		{ name: 'Month', value: 'ym:s:month' },
		{ name: 'Year', value: 'ym:s:year' },
		{ name: 'Hour', value: 'ym:s:hour' },
		{ name: 'Minute', value: 'ym:s:minute' },
		{ name: 'Referer', value: 'ym:s:referer' },
		{ name: 'Source', value: 'ym:s:<attribution>Source' },
		{ name: 'Medium', value: 'ym:s:<attribution>Medium' },
		{ name: 'Campaign', value: 'ym:s:<attribution>Campaign' },
		{ name: 'Keyword', value: 'ym:s:<attribution>Keyword' },
		{ name: 'Ad Content', value: 'ym:s:<attribution>AdContent' },
		{ name: 'Device Category', value: 'ym:s:deviceCategory' },
		{ name: 'Mobile Device Model', value: 'ym:s:mobileDeviceModel' },
		{ name: 'OS Family', value: 'ym:s:operatingSystemRoot' },
		{ name: 'Browser', value: 'ym:s:browser' },
		{ name: 'Country', value: 'ym:s:country' },
		{ name: 'Region', value: 'ym:s:region' },
		{ name: 'City', value: 'ym:s:city' },
		{ name: 'Page URL', value: 'ym:pv:URL' },
		{ name: 'Page Title', value: 'ym:pv:title' },
		{ name: 'Social Network', value: 'ym:s:socialNetwork' },
		{ name: 'Age', value: 'ym:s:ageInterval' },
		{ name: 'Gender', value: 'ym:s:gender' },
	];
}
