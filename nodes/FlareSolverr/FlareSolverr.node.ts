import {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
} from 'n8n-workflow';

export class FlareSolverr implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'FlareSolverr',
		name: 'flareSolverr',
		icon: { light: 'file:flareSolverr.svg', dark: 'file:flareSolverr.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Solve Cloudflare challenges through a FlareSolverr instance',
		defaults: { name: 'FlareSolverr' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'flareSolverrApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Create Session', value: 'createSession', action: 'Create a session' },
					{ name: 'Destroy Session', value: 'destroySession', action: 'Destroy a session' },
					{ name: 'List Sessions', value: 'listSessions', action: 'List the sessions' },
					{ name: 'Request Get', value: 'requestGet', action: 'Solve a GET request' },
					{ name: 'Request Post', value: 'requestPost', action: 'Solve a POST request' },
				],
				default: 'requestGet',
			},
			{
				displayName: 'URL',
				name: 'url',
				type: 'string',
				default: '',
				required: true,
				description: 'Target URL to fetch through FlareSolverr',
				displayOptions: { show: { operation: ['requestGet', 'requestPost'] } },
			},
			{
				displayName: 'Post Data',
				name: 'postData',
				type: 'string',
				default: '',
				description: 'Application/x-www-form-urlencoded body',
				displayOptions: { show: { operation: ['requestPost'] } },
			},
			{
				displayName: 'Session',
				name: 'session',
				type: 'string',
				default: '',
				description: 'Session ID to use or (for destroy) to remove',
				displayOptions: {
					show: { operation: ['requestGet', 'requestPost', 'createSession', 'destroySession'] },
				},
			},
			{
				displayName: 'Max Timeout (Ms)',
				name: 'maxTimeout',
				type: 'number',
				default: 60000,
				displayOptions: { show: { operation: ['requestGet', 'requestPost'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const CMD_BY_OP: Record<string, string> = {
			requestGet: 'request.get',
			requestPost: 'request.post',
			createSession: 'sessions.create',
			listSessions: 'sessions.list',
			destroySession: 'sessions.destroy',
		};

		for (let i = 0; i < items.length; i++) {
			try {
				const credentials = await this.getCredentials('flareSolverrApi', i);
				const baseURL = (credentials.baseUrl as string).replace(/\/+$/, '');
				const operation = this.getNodeParameter('operation', i) as string;
				const param = <T>(name: string, fallback?: T) =>
					this.getNodeParameter(name, i, fallback as T) as T;

				const body: IDataObject = { cmd: CMD_BY_OP[operation] };
				if (operation === 'requestGet' || operation === 'requestPost') {
					body.url = param<string>('url');
					body.maxTimeout = param<number>('maxTimeout', 60000);
					const session = param<string>('session', '');
					if (session) body.session = session;
					if (operation === 'requestPost') body.postData = param<string>('postData', '');
				}
				if (operation === 'createSession' || operation === 'destroySession') {
					const session = param<string>('session', '');
					if (session) body.session = session;
				}

				const options: IHttpRequestOptions = {
					method: 'POST' as IHttpRequestMethods,
					baseURL,
					url: '/v1',
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'flareSolverrApi',
					options,
				);

				returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
