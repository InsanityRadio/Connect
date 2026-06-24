import Model from './Model';
import User from './User';

export default class Post extends Model {

	constructor (data) {
		super(data);

		this.attr_reader('_id');
		this.attr_reader('uuid');
		this.attr_reader('platform');

		this.attr_reader('user', User);
		this.attr_reader('date');
		this.attr_reader('body');
		this.attr_reader('attatchments');
	}

}