import {
	NodeApiError,
	NodeConnectionTypes,
	type IDataObject,
	type IExecuteFunctions,
	type IHttpRequestOptions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type JsonObject,
} from 'n8n-workflow';

const BASE_URL = 'https://api.pagefacet.dev';

export class PageFacet implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'PageFacet',
		name: 'pageFacet',
		icon: {
			light: 'file:pagefacet.svg',
			dark: 'file:pagefacet.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description:
			'Capture website screenshots, clean Markdown, ComputedDesign tokens, site checks, and dossiers via PageFacet',
		defaults: {
			name: 'PageFacet',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'pageFacetApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Extract Markdown',
						value: 'markdown',
						description: 'Extract clean Markdown, metadata, links, and receipt ($0.50/1K Reader, $1.50/1K Browser)',
						action: 'Extract clean Markdown from a URL',
					},
					{
						name: 'Capture Screenshot & Design',
						value: 'screenshot',
						description: 'Capture PC/H5 screenshots, Markdown, and ComputedDesign tokens ($3/1K single, $5/1K dual)',
						action: 'Capture website screenshot and design tokens',
					},
					{
						name: 'Site Check',
						value: 'siteCheck',
						description: 'Browser-free DNS, TLS, redirects, and site verdict ($0.50/1K)',
						action: 'Check site reachability and verdict',
					},
					{
						name: 'Site Dossier',
						value: 'siteDossier',
						description: 'Build a multi-page Basic (4p) or Deep (up to 10p) site dossier',
						action: 'Build multi-page site dossier',
					},
					{
						name: 'Get Account',
						value: 'account',
						description: 'Inspect credit balance, tier, lane limits, and daily usage ($0)',
						action: 'Inspect PageFacet account balance',
					},
				],
				default: 'markdown',
			},
			{
				displayName: 'URL',
				name: 'url',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://example.com',
				description: 'Public HTTP or HTTPS URL to capture or check',
				displayOptions: {
					show: {
						operation: ['markdown', 'screenshot', 'siteCheck', 'siteDossier'],
					},
				},
			},
			{
				displayName: 'Extraction Mode',
				name: 'mode',
				type: 'options',
				options: [
					{ name: 'Auto (Reader -> Browser)', value: 'auto' },
					{ name: 'Reader ($0.50/1K)', value: 'reader' },
					{ name: 'Browser ($1.50/1K)', value: 'browser' },
				],
				default: 'auto',
				displayOptions: {
					show: { operation: ['markdown'] },
				},
			},
			{
				displayName: 'Viewports',
				name: 'viewports',
				type: 'multiOptions',
				options: [
					{ name: 'Desktop (1440x900)', value: 'desktop' },
					{ name: 'Mobile (390x844)', value: 'mobile' },
				],
				default: ['desktop'],
				displayOptions: {
					show: { operation: ['screenshot'] },
				},
			},
			{
				displayName: 'Full Page',
				name: 'fullPage',
				type: 'boolean',
				default: false,
				description: 'Whether to capture full-page height up to 16,000px (+$1.00/1K per viewport)',
				displayOptions: {
					show: { operation: ['screenshot'] },
				},
			},
			{
				displayName: 'Dossier Depth',
				name: 'depth',
				type: 'options',
				options: [
					{ name: 'Basic (4 direct pages, $16/1K)', value: 'basic' },
					{ name: 'Deep (up to 10 pages, $5/1K/page, paid packs)', value: 'deep' },
				],
				default: 'basic',
				displayOptions: {
					show: { operation: ['siteDossier'] },
				},
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						operation: ['markdown', 'screenshot', 'siteCheck', 'siteDossier'],
					},
				},
				options: [
					{
						displayName: 'Cost Budget (USD)',
						name: 'costBudget',
						type: 'string',
						default: '',
						placeholder: '0.0050',
						description: 'Hard per-request USD budget ceiling (HTTP 422 at $0 if exceeded)',
					},
					{
						displayName: 'Fresh (Skip 24h Cache)',
						name: 'fresh',
						type: 'boolean',
						default: false,
						description: 'Whether to skip the $0 24-hour shared public cache',
					},
					{
						displayName: 'Privacy Mode',
						name: 'privacy',
						type: 'options',
						options: [
							{ name: 'Standard', value: 'standard' },
							{ name: 'Private (Isolated, No Shared Cache)', value: 'private' },
						],
						default: 'standard',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				let options: IHttpRequestOptions;

				if (operation === 'account') {
					options = {
						method: 'GET',
						url: `${BASE_URL}/v1/account`,
						json: true,
					};
				} else {
					const url = this.getNodeParameter('url', i) as string;
					const extra = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;
					const body: IDataObject = { url };
					if (extra.fresh === true) body.fresh = true;
					if (typeof extra.privacy === 'string' && extra.privacy && operation !== 'siteCheck') {
						body.privacy = extra.privacy;
					}
					if (typeof extra.costBudget === 'string' && extra.costBudget.trim()) {
						body.cost_budget = extra.costBudget.trim();
					}

					let endpoint = '/v1/markdown';
					if (operation === 'markdown') {
						body.mode = this.getNodeParameter('mode', i) as string;
					} else if (operation === 'screenshot') {
						endpoint = '/v1/screenshot';
						body.viewports = this.getNodeParameter('viewports', i) as string[];
						body.full_page = this.getNodeParameter('fullPage', i) as boolean;
					} else if (operation === 'siteCheck') {
						endpoint = '/v1/site/check';
					} else if (operation === 'siteDossier') {
						endpoint = '/v1/site/dossier';
						body.depth = this.getNodeParameter('depth', i) as string;
					}

					options = {
						method: 'POST',
						url: `${BASE_URL}${endpoint}`,
						body,
						json: true,
					};
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'pageFacetApi',
					options,
				)) as IDataObject;

				returnData.push({ json: response, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error instanceof Error ? error.message : String(error) },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
