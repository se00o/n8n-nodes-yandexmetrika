import {
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class YandexMetrikaOAuth2Api implements ICredentialType {
	name = 'yandexMetrikaOAuth2Api';
	displayName = 'Yandex Metrika OAuth2 API';
	documentationUrl = 'https://yandex.com/dev/metrika/doc/api2/';
	properties: INodeProperties[] = [
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: 'https://oauth.yandex.com/authorize',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://oauth.yandex.com/token',
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: 'metrika:read',
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: 'response_type=code',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'options',
			options: [
				{
					name: 'Header',
					value: 'header',
				},
			],
			default: 'header',
		},
	];
}
