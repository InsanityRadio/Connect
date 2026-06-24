import Model from './Model';

export default class Site extends Model {

	constructor (data) {
		super(data);

		this.attr_reader('_id');
		this.attr_reader('id');
		this.attr_reader('display');
	}

}
