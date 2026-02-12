import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
} from 'n8n-workflow';

import {
	yandexMetrikaApiRequest,
	yandexMetrikaApiRequestAllItems,
	loadCounters,
	searchCounters,
	getMetrics,
	getDimensions,
} from './GenericFunctions';

import { ICounter, IReportData } from './types';

export class YandexMetrika implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Yandex Metrika',
		name: 'yandexMetrika',
		icon: 'file:yandexmetrika.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Consume Yandex Metrika API',
		defaults: {
			name: 'Yandex Metrika',
			color: '#ff0000',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'yandexMetrikaOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Counter',
						value: 'counter',
						description: 'Manage counters',
					},
					{
						name: 'Report',
						value: 'report',
						description: 'Get statistics reports',
					},
				],
				default: 'counter',
			},

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: [
							'counter',
						],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get a counter',
						action: 'Get a counter',
					},
					{
						name: 'Get All',
						value: 'getAll',
						description: 'Get all counters',
						action: 'Get all counters',
					},
				],
				default: 'getAll',
			},

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: [
							'report',
						],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get a report',
						action: 'Get a report',
					},
				],
				default: 'get',
			},

			// Counter: Get
			{
				displayName: 'Counter ID',
				name: 'counterId',
				type: 'resourceLocator',
				default: { mode: 'list', value: '' },
				required: true,
				displayOptions: {
					show: {
						resource: [
							'counter',
						],
						operation: [
							'get',
						],
					},
				},
				modes: [
					{
						displayName: 'From List',
						name: 'list',
						type: 'list',
						placeholder: 'Select a counter...',
						typeOptions: {
							searchListMethod: 'searchCounters',
							searchable: true,
						},
					},
					{
						displayName: 'ID',
						name: 'id',
						type: 'string',
						placeholder: '123456',
					},
				],
			},

			// Counter: Get All
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: {
					show: {
						resource: [
							'counter',
						],
						operation: [
							'getAll',
						],
					},
				},
				default: false,
				description: 'Whether to return all results or only up to a given limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: [
							'counter',
						],
						operation: [
							'getAll',
						],
						returnAll: [
							false,
						],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 500,
				},
				default: 50,
				description: 'Max number of results to return',
			},

			// Report: Get
			{
				displayName: 'Counter ID',
				name: 'counterId',
				type: 'resourceLocator',
				default: { mode: 'list', value: '' },
				required: true,
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				modes: [
					{
						displayName: 'From List',
						name: 'list',
						type: 'list',
						placeholder: 'Select a counter...',
						typeOptions: {
							searchListMethod: 'searchCounters',
							searchable: true,
						},
					},
					{
						displayName: 'ID',
						name: 'id',
						type: 'string',
						placeholder: '123456',
					},
				],
			},
			{
				displayName: 'Metrics',
				name: 'metrics',
				type: 'multiOptions',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				typeOptions: {
					loadOptionsMethod: 'getMetrics',
				},
				default: [],
				description: 'Metrics to include in the report',
			},
			{
				displayName: 'Dimensions',
				name: 'dimensions',
				type: 'multiOptions',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				typeOptions: {
					loadOptionsMethod: 'getDimensions',
				},
				default: [],
				description: 'Dimensions to group the data by',
			},
			{
				displayName: 'Start Date',
				name: 'startDate',
				type: 'dateTime',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				default: '',
				required: true,
				description: 'Start date for the report (YYYY-MM-DD format)',
			},
			{
				displayName: 'End Date',
				name: 'endDate',
				type: 'dateTime',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				default: '',
				required: true,
				description: 'End date for the report (YYYY-MM-DD format)',
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'string',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				default: '',
				placeholder: 'ym:s:trafficSource==\'organic\'',
				description: 'Filters to apply to the data. Use Yandex Metrika filter syntax',
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'string',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				default: '',
				placeholder: '-ym:s:visits',
				description: 'Sort order for the results. Prefix with - for descending',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: {
					show: {
						resource: [
							'report',
						],
						operation: [
							'get',
						],
					},
				},
				typeOptions: {
					minValue: 1,
					maxValue: 100000,
				},
				default: 1000,
				description: 'Maximum number of rows to return',
			},
		],
	};

	methods = {
		loadOptions: {
			getMetrics,
			getDimensions,
		},
		listSearch: {
			searchCounters,
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const length = items.length;

		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < length; i++) {
			try {
				if (resource === 'counter') {
					if (operation === 'get') {
						// Get a specific counter
						const counterIdParameter = this.getNodeParameter('counterId', i) as { mode: string; value: string };
						const counterId = counterIdParameter.mode === 'id' ? counterIdParameter.value : counterIdParameter.value;

						const response = await yandexMetrikaApiRequest.call(
							this,
							'GET',
							`/management/v1/counter/${counterId}`,
						);

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(response.counter as ICounter),
							{ itemData: { item: i } },
						);

						returnData.push(...executionData);
					} else if (operation === 'getAll') {
						// Get all counters
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const limit = this.getNodeParameter('limit', i, 50) as number;

						let response;

						if (returnAll) {
							response = await yandexMetrikaApiRequestAllItems.call(
								this,
								'GET',
								'/management/v1/counters',
							);
						} else {
							const qs: { [key: string]: any } = {};
							qs.limit = limit;
							qs.offset = 0;

							const apiResponse = await yandexMetrikaApiRequest.call(
								this,
								'GET',
								'/management/v1/counters',
								{},
								qs,
							);
							response = apiResponse.counters || [];
						}

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(response as ICounter[]),
							{ itemData: { item: i } },
						);

						returnData.push(...executionData);
					}
				} else if (resource === 'report') {
					if (operation === 'get') {
						// Get report data
						const counterIdParameter = this.getNodeParameter('counterId', i) as { mode: string; value: string };
						const counterId = counterIdParameter.mode === 'id' ? counterIdParameter.value : counterIdParameter.value;

						const metrics = this.getNodeParameter('metrics', i) as string[];
						const dimensions = this.getNodeParameter('dimensions', i) as string[];
						const startDate = this.getNodeParameter('startDate', i) as string;
						const endDate = this.getNodeParameter('endDate', i) as string;
						const filters = this.getNodeParameter('filters', i, '') as string;
						const sort = this.getNodeParameter('sort', i, '') as string;
						const limit = this.getNodeParameter('limit', i, 1000) as number;

						if (!metrics || metrics.length === 0) {
							throw new NodeOperationError(this.getNode(), 'At least one metric must be specified');
						}

						const qs: { [key: string]: any } = {};
						qs.ids = counterId;
						qs.metrics = metrics.join(',');

						if (dimensions && dimensions.length > 0) {
							qs.dimensions = dimensions.join(',');
						}

						qs.date1 = startDate;
						qs.date2 = endDate;

						if (filters) {
							qs.filters = filters;
						}

						if (sort) {
							qs.sort = sort;
						}

						qs.limit = limit;
						qs.offset = 0;

						const response = await yandexMetrikaApiRequest.call(
							this,
							'GET',
							'/stat/v1/data',
							{},
							qs,
						);

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(response as IReportData),
							{ itemData: { item: i } },
						);

						returnData.push(...executionData);
					}
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error.message,
						},
						pairedItem: {
							item: i,
						},
					});
					continue;
				}
				throw error;
			}
		}

		return this.prepareOutputData(returnData);
	}
}
