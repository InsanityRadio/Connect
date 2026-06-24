import Parser from './Parser';
import Backend from '../network/Backend';

export default class Connection {
	subscriptions = [];
	activeSubscriptions = [];
	connected = false;

	parser = new Parser();

	constructor () {
		this.backend = new Backend();

		this.backend.addEventListener('open', () => {
			this.connected = true;
			this.updateSubscriptions();
		})

		this.backend.addEventListener('closed', () => { this.connected = false; });
		this.backend.addEventListener('reconnecting', () => { this.connected = false; });
		this.backend.addEventListener('data', (data) => this.handleData(data));

		this.backend.addEventListener('authfail', () => {
			this.onAuth();
		})

		// console.log('opening connection', this);
		window._connection = this;

	}

	connect () {
		this.backend.connect();
	}

	disconnect () {
		this.backend.disconnect();
	}

	/**
	 * An inbound packet must be a JSON object. 
	 * An example packet:
	 * {
	 *   t: 'sub',
	 *   p: { (data payload) }
	 * }
	 */
	handleData (data) {
		let posts;
		switch (data.t) {
			case 'sub':

				let payload = data.p;

				// console.log('sub', payload)
				let site = this.parser.parseSite(payload.site);
				let platforms = this.parser.parsePlatforms(payload.accounts);
				let columns = this.parser.parseColumns(payload.columns);
				posts = this.parser.parseData(payload.data)

				this.activeSubscriptions.push(site.id);
				this.onSubscribe(site, platforms, posts);
				this.onColumns(site, columns);
				break;

			case 'uns':
				this.activeSubscriptions = this.activeSubscriptions.filter((a) => a != data.p);
				this.onUnsubscribe(data.p);
				break;

			case 'frag':
				posts = this.parser.parseData(data.p);
				this.onFragment(posts);
				break;

			case 'col':
				let myPayload = data.p;

				// console.log('cols', myPayload)
				let mySite = this.parser.parseSite(myPayload.site);
				let myColumns = this.parser.parseColumns(myPayload.columns);

				this.onColumns(mySite, myColumns);
				break;
		}
	}

	/* Subscribe to updates from the given site ID */
	subscribe (siteID) {
		this.subscriptions.push(siteID);
		this.updateSubscriptions();
	}

	/* Unsubscribe from the given site ID */
	unsubscribe (siteID) {
		this.subscriptions = this.subscriptions.filter((a) => a != siteID);
		this.updateSubscriptions();

	}

	/* Creates a new column with the specified label */
	createColumn (siteId, label, global) {
		this.backend.send({
			t: 'col',
			l: label,
			p: siteId,
			g: global || false,
		});
	}

	addToColumn (siteId, postId, columnId) {
		this.backend.send({
			t: 'drg',
			o: postId,
			p: siteId,
			c: columnId
		});
	}

	removeFromColumn (siteId, postId, columnId) {
		this.backend.send({
			t: 'del',
			o: postId,
			p: siteId,
			c: columnId
		});
	}

	deleteColumn (siteId, columnId) {
		this.backend.send({
			t: 'rmCol',
			p: siteId,
			c: columnId
		});
	}

	updateSubscriptions () {
		if (!this.connected) {
			return;
		}

		let sc = this.subscriptions.slice(0);
		let ac = this.activeSubscriptions.slice(0);

		for (var i = sc.length - 1; i >= 0; i--) {
			for (var j = ac.length - 1; j >= 0; j--) {
				// If they're identical, delete from both sc and as.
				// Looping the array backwards means that when we delete elements we don't mess up the index
				if (sc[i] == ac[j]) {
					delete sc[i];
					delete ac[j];
				}
			}
		}

		// Any remaining items in subscriptions are not yet active, send a request
		for (var i = 0; i < sc.length; i++) {
			this.backend.send({ t: 'sub', p: sc[i] });
		}

		// Any remaining items in active subscriptions should be removed, send a request
		for (var i = 0; i < ac.length; i++) {
			this.backend.send({ t: 'uns', p: ac[i] });
		}

	}

	onSubscribe (site, platforms, data) {}
	onColumns (site, columns) { }
	onUnsubscribe (siteID) { }
	onFragment (data) { }
	onAuth () {}
}