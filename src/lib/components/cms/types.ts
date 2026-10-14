export interface Column<R> {
	key: string;
	label: string;
	sortable?: boolean;
	align?: 'left' | 'right';
	width?: string;
	value?: (row: R) => string | number;
}
