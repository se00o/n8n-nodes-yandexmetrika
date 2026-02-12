export interface ICounter {
	id: number;
	status: string;
	name: string;
	site?: string;
	type: string;
	favorite: boolean;
	permission: string;
	owner_login?: string;
	code_status?: string;
	activity_status?: string;
	webvisor?: {
		arch_enabled: number;
		arch_type: string;
		load_player_type: string;
		wv_version: number;
		allow_wv2: boolean;
		notify_wv2: boolean;
		wv_forms: number;
	};
	code_options?: {
		async: number;
		informer?: {
			enabled: number;
			type: string;
			size: number;
			indicator: string;
			color_start: string;
			color_end: string;
			color_text: number;
			color_arrow: number;
		};
		visor: number;
		track_hash: number;
		xml_site: number;
		clickmap: number;
		in_one_line: number;
		ecommerce: number;
		alternative_cdn: number;
		ecommerce_object?: string;
	};
}

export interface IReportData {
	query: {
		ids: number[];
		dimensions?: string[];
		metrics?: string[];
		sort?: string[];
		date1: string;
		date2: string;
		limit?: number;
		offset?: number;
		filters?: string;
		include_undefined?: boolean;
		lang?: string;
		pretty?: boolean;
		accuracy?: string;
		async?: boolean;
		attribution?: string;
		currency?: string;
		auto_group_size?: string;
		group?: string;
		quantile?: number;
		offline_window?: number;
		group_dimensions?: string;
		auto_group_type?: string;
	};
	data: Array<{
		dimensions: Array<{
			name: string;
		} | {
			name: string;
			id: string;
		}>;
		metrics: number[];
	}>;
	total_rows: number;
	total_rows_rounded: boolean;
	sampled: boolean;
	sample_share: number;
	sample_size: number;
	sample_space: number;
	data_lag: number;
	totals?: number[];
	min?: number[];
	max?: number[];
}

export interface IOperation {
	name: string;
	value: string;
}

export interface IResource {
	name: string;
	value: string;
}
