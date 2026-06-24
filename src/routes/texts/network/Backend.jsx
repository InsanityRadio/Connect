import apiFetch from '../../../apiFetch';

export default class Backend {
	listeners = {};

	connect () {
		this.closed = false;

		if (!window.localStorage.getItem('ns:jwt')) {
			this.dispatch('authfail');
			return;
		}

		this.ws = new WebSocket('ws' + window.origin.substr(4) + '/subscribe/?jwt=' + window.escape(window.localStorage.getItem('ns:jwt')));
		this.ws.onopen = () => {
			this.dispatch('open');
		}
		this.ws.onclose = async () => {
			if (!this.closed) {
				// Try and reconnect in 1 second
				if (!(await apiFetch('/sites/')).status == 401) {
					this.dispatch('authfail');
					this.disconnect();
				}

				setTimeout(this.connect.bind(this), 1000);
				this.dispatch('reconnecting')
			} else {
				this.dispatch('closed')
			}
		}
		this.ws.onerror = (e, a, b) => {
			this.dispatch('error');
		}
		this.ws.onmessage = (msg) => {
			if (msg.data.length > 0)
				this.dispatch('data', JSON.parse(msg.data));
		}
	}

	send (data) {
		this.ws.send(JSON.stringify(data));
	}

	disconnect () {
		this.closed = true;
		this.ws.close();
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