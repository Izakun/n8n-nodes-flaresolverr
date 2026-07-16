import { ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class FlareSolverrApi implements ICredentialType {
	name = 'flareSolverrApi';

	displayName = 'FlareSolverr API';

	icon = 'file:flareSolverrApi.svg' as const;

	documentationUrl = 'https://github.com/FlareSolverr/FlareSolverr';

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://flaresolverr:8191',
			required: true,
			description: 'Base URL of the FlareSolverr instance (e.g. http://flaresolverr:8191)',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/',
		},
	};
}
