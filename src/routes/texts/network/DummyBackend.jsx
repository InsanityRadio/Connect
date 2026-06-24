import TEST_DATA from './test/data';

export default class Backend {
	listeners = {};

	connect () {
		this.dispatch('open');
	}

	disconnect () {
		this.closed = true;
		this.dispatch('closed');
	}

	send (data) {
		if (data.t == 'sub') {
			setTimeout(() => {
				this.dispatch('data', {
					t: 'sub',
					p: TEST_DATA
				})
			}, 1);
		}
	}

	addEventListener (event, callback) {
		if (this.listeners[event] == undefined) {
			this.listeners[event] = [];
		}
		this.listeners[event].push(callback);
	}

	dispatch (event, data) {
		if (this.listeners[event] == undefined) {
			return;
		}
		this.listeners[event].forEach((e) => e(data));
	}
}