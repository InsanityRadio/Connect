import Site from './Site';
import Platform from './Platform';
import Post from './Post';
import Column from './Column';

export default class Parser {

	parseSite (site) {
		return new Site(site);
	}

	parsePlatforms (platforms) {
		for (var i in platforms) {
			platforms[i] = new Platform(platforms[i]);
		}
		return platforms;
	}

	parseData (data) {
		return data.map((d) => new Post(d));
	}

	parseColumns (columns) {
		for (var i in columns) {
			columns[i] = new Column(columns[i]);
		}
		return columns;
	}
	
}