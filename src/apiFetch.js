module.exports = function (url, args) {
	if (args == null) {
		args = {}
	}
	if (args.headers == null) {
		args.headers = new Headers();
	}

	if (args.body && typeof args.body == 'object') {
		let data = args.body;
		args.body = new URLSearchParams(data);
	}

	if (args.headers.set) {
		args.headers.set('Authorization', 'Bearer ' + window.localStorage.getItem('ns:jwt'))
	} else {
		args.headers['Authorization'] = 'Bearer ' + window.localStorage.getItem('ns:jwt');
	}

	return fetch(url, args);
}