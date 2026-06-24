const { createProxyMiddleware } = require('http-proxy-middleware');
const BUILD = require('../package.json').version;

const HOST = 'connect.insanityradio.com';
const HTTP_TARGET = `https://${HOST}`;
const WS_TARGET = `wss://${HOST}`;

module.exports = function (app) {
	const httpProxy = createProxyMiddleware({
		target: 'http://localhost:8002' || HTTP_TARGET,
		changeOrigin: true,
	});

	const httpLiveProxy = createProxyMiddleware({
		target: HTTP_TARGET,
		changeOrigin: true,
	});
	app.use(['/login', '/users', '/sites', '/accounts', '/preview'], httpProxy);
	app.use(['/cameras_playlist', '/cameras_links'], httpLiveProxy);

	const smtProxy = createProxyMiddleware('/subscribe', {
		target: WS_TARGET,
		ws: true,
		changeOrigin: true,
		logLevel: 'debug',
		timeout: 0,
		proxyTimeout: 0
	});
	app.use(smtProxy);

	const teleProxy = createProxyMiddleware('/backend', {
		target: WS_TARGET,
		ws: true,
		changeOrigin: true,
		logLevel: 'debug',
		timeout: 0,
		proxyTimeout: 0
	});
	app.use(teleProxy);

	const camerasProxy = createProxyMiddleware('/cameras_backend', {
		target: WS_TARGET,
		ws: true,
		changeOrigin: true,
		logLevel: 'debug',
		timeout: 0,
		proxyTimeout: 0
	});
	app.use(camerasProxy);

	const sipProxy = createProxyMiddleware('/sip', {
		target: WS_TARGET,
		ws: true,
		changeOrigin: true,
		logLevel: 'debug',
		timeout: 0,
		proxyTimeout: 0
	});
	app.use(sipProxy);

	app.use('/ping', (req, res) => {
		res.status(200).json({ BUILD });
	});

	const devServer = app.listen && app;
	if (devServer && devServer.on) {
		devServer.on('upgrade', smtProxy.upgrade, teleProxy.upgrade, camerasProxy.upgrade, sipProxy.upgrade);
	}
};
