import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class PageFacetApi implements ICredentialType {
	name = 'pageFacetApi';

	displayName = 'PageFacet API';

	icon: Icon = {
		light: 'file:../nodes/PageFacet/pagefacet.svg',
		dark: 'file:../nodes/PageFacet/pagefacet.dark.svg',
	};

	documentationUrl = 'https://pagefacet.dev/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: {
				'password': true,
			},
			default: '',
			required: true,
			placeholder: 'pgf_...',
			description: 'Your PageFacet API key (starts with pgf_). See https://pagefacet.dev/docs.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.pagefacet.dev',
			url: '/v1/account',
			method: 'GET',
		},
	};
}
