import Model from './Model';

export default class Column extends Model {

	constructor (data) {
		super(data);

		this.attr_reader('_id');
		this.attr_reader('siteId');
		this.attr_reader('label');
		this.attr_reader('query');
	}

}