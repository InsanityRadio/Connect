import Model from './Model';

export default class Post extends Model {

	constructor (data) {
		super(data);

		this.attr_reader('_id');
		this.attr_reader('display');
		this.attr_reader('handle');
		this.attr_reader('uuid');
		this.attr_reader('profileImage');
	}

}