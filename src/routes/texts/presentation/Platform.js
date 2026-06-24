import Model from './Model';

export default class Platform extends Model {

	constructor (data, platformID) {
		data['id'] = platformID;
		super(data);

		this.attr_reader('_id');
		this.attr_reader('id');
		this.attr_reader('type');
		this.attr_reader('handle');
		this.attr_reader('display');
	}

}