import React from 'react';

import Connection from '../presentation/Connection';
//import PlatformProvider from '../components/platforms/PlatformProvider';

// Timeline manages the data for a site.

// Its main output is an array of Post components that can be rendered and interacted with. 

export default class Timeline {
	data = [];

	constructor (siteID) {
		this.siteID = siteID;
	}

	connect () {
		this.connection = new Connection();
		this.connection.onSubscribe = (site, platforms, data) => {
			this.timeline = [];
			this.site = site;
			this.platforms = platforms;
			this.columns = [];

			this.data = data; // data.map((fields) => [fields, this.getComponent(fields)]);

			// console.log('BOOTSTRAPPED SITE', site, platforms, data);
			this.onChange();
		}

		this.connection.onColumns = (site, columns) => {
			// Check we haven't changed site since
			if (this.site.id != site._id) {
				return;
			}

			// console.log('got dem columns', columns);
			this.columns = columns;

			this.onChange();
		}

		this.connection.onAuth = (data) => {
			this.onAuth && this.onAuth();
		}

		this.connection.onFragment = (data) => {
			//data = data.map((fields) => [fields, this.getComponent(fields)]);
			data.reverse().forEach((r) => {
				let index = this.data.findIndex((i) => i.__id == r.__id && i._columnId == r._columnId)
				if (index > -1) {
					if (r._removed) {
						this.data.splice(index, 1);
						this.onChange();
					} else {
						// console.log('Discarding duplicate', r);
					}
					return;
				}
				// console.log('unshifting', r)
				this.data.unshift(r)
			});
			this.onChange();
		}

		this.connection.connect();
		this.connection.subscribe(this.siteID);
	}

	disconnect () {
		if (this.connection) {
			this.connection.disconnect();
		}
	}

	onChange () { }

	reduce (columnId) {
		return this.data.slice(0, 200).filter((a) => {
			return a._columnId == columnId;
		});
	}

	addToColumn (siteId, postId, columnId) {
		return this.connection.addToColumn(siteId, postId, columnId);
	}

	removeFromColumn (siteId, postId, columnId) {
		return this.connection.removeFromColumn(siteId, postId, columnId);
	}

	/* getComponent (fields) {
		let platform = this.platforms[fields.platform];
		let Comp = PlatformProvider.getPost(platform.type);
		return <Comp fields={ fields } />;
	} */

}