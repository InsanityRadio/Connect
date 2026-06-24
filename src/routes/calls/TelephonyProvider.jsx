import React from 'react';
import { Dialog, DialogFooter, DefaultButton, PrimaryButton, mergeStyleSets } from '@fluentui/react';
import { Web } from "sip.js";
// import uuid from 'uuid';

import CallerReadyState from './CallerReadyState';


import apiFetch from '../../apiFetch';

const { v4, v5 } = require('uuid');

const context = React.createContext();

function withTelephony (Component) {
	return function (props) {
		return <context.Consumer>{ (value) => <Component {...props} telephony={ value } /> }</context.Consumer>
	}
}

export { withTelephony }

const SIP_SERVER = 'sip.insn.it';
// const WS_HOST = 'wss://sip.insn.it/ws';
const WS_HOST = window.origin.replace('http', 'ws') + '/backend';
const SIP_HOST = window.origin.replace('http', 'ws') + '/sip';
const EXT = '6000';


export class TelephonyProvider extends React.Component {
	state = {
		handsets: [],
		lines: [],
		connections: {}
	}
	constructor (props) {
		super(props)
		this.styles = mergeStyleSets({
			audio: {
				display: 'none'
			}
		})

		this.state.config = localStorage.getItem('MCSETTINGS') && JSON.parse(localStorage.getItem('MCSETTINGS')) || {};

		this.state.browserId = localStorage.getItem('INSTANCE') || this._makeInstanceId()

		Object.assign(this.state, this);
	}

	_makeInstanceId () {
		let uid = v4();
		localStorage.setItem('INSTANCE', uid)
		return uid;
	}

	componentDidMount () {
		// okay, connect 
		this.connect()
	}

	async componentWillUnmount () {
		this.dead = true;

		for (let ext in this.state.connections) {
			await this.state.connections[ext].unregister();
			await this.state.connections[ext].disconnect();
		}
	}

	connect = () => {
		// okay, what lines do we want?
		if (!this.webSocket || this.webSocket.readyState >= 2) {
			this.connectToBackend()
		}
	}

	isLocal (extension) {
		return this.state.config[extension]?.enabled
	}

	findExtension () {
		return 'sip:6000@' + SERVER;
	}

	connectToBackend () {
		let socket = this.webSocket = new WebSocket(WS_HOST + '?auth=' + localStorage.getItem('ns:jwt'));

		let ready = false;

		clearInterval(this._keepAlive)
		this._keepAlive = setInterval(function () {
			socket.send(JSON.stringify({ type: 'keepalive' }))
		}, 10000)

		socket.onopen = () => {
			// console.log('!! CONNECTED TO BE')
		}

		socket.onclose = async () => {
			if (this.dead) {
				return;
			}
			if (!(await apiFetch('/sites/')).status == 401) {
				return this.props.onAuth();
			}

			this.connectToBackend();
		}

		socket.onmessage = (message) => {
			let data = JSON.parse(message.data);
			// console.log('BE MESSAGE !!', data)

			if (data.type != 'state') {
				return;
			}

			this.setState((oldState) => {
				const handsets = oldState.handsets.slice(0);

				const lines = oldState.lines.slice(0);

				for (var i in data.lines) {
					lines[i] = Object.assign({}, lines[i], data.lines[i]);
				}

				for (var i in data.handsets) {
					handsets[i] = Object.assign({}, handsets[i], data.handsets[i]);
				}

				let state = {
					handsets,
					blocked: data.blocked,
					lines
				}

				if (!oldState.handset) {
					state.handset = state.handsets.find((h) => this.isLocal(h.extension))

					if (!state.handset && localStorage.getItem('last-handset')) {
						state.handset = state.handsets.find(h => h.extension == localStorage.getItem('last-handset'))
					}
				}

				return state;
			}, () => {
				if (ready == true || this.state.handsets.length == 0) {
					return;
				}
				ready = true;

				this.connectToSIP();
			})
		}
	}

	connectToSIP () {
		// console.log('sip connect');

		this.state.handsets.filter((a) => this.isLocal(a.extension)).map(async (h) => {
			/* var stack = new SIPml.Stack({
				realm: SERVER,
				impi: String(5000), //  String(h.extension),
				impu: 'sip:5000@' + SERVER + ':5060',
				websocket_proxy_url: 'wss://' + SERVER + ':8089/ws',
				password: 'FB8C005A87',
				events_listener: { events: '*', listener: (e) => this.onSipEvent(h, stack, e) }
			});
			this.handsets[h.id] = stack;
			stack.start(); */

			const instanceId = v5(h.extension + this.state.browserId, '81b37b79-862e-4141-b8eb-1bf9904ec976');
			const options = {
				aor: 'sip:5000@' + SIP_SERVER + ':5060',
				userAgentOptions: {
					authorizationPassword: 'FB8C005A87',
					instanceId,
					instanceIdAlwaysAdded: true,
					sipjsId: instanceId
				},
				media: {
					remote: {
						constraints: {
							audio: {
								deviceId: {
									exact: this.state.config[h.extension].inputDevice
								}
							},
							video: false
						},
						audio: this._audioSinks[h.extension]
					}
				},
			}

			if (this.state.connections[h.extension]) {
				// console.log('already connected', h.extension)
				let line = this.state.connections[h.extension];

				if (line.isConnected()) {
					return;
				} else {
					await line.connect();
					return await line.register();
				}
			}

			// console.log('make line with options', options)

			const line = this.state.connections[h.extension] = new Web.SimpleUser(
				SIP_HOST + '?auth=' + localStorage.getItem('ns:jwt'),
				options
			)

			line.delegate = {
				onCallReceived: async () => {
					// console.log('incoming call', h)
					await line.answer()
				},
				onCallHangup: () => {
					if (this.dead) return;
				},
				onUnregistered: async () => {
					// backend should auto re-register
				},

				onServerDisconnect: () => {
					// should attempt to auto reconnect
				},

				onRegistered: async () => {
					// if we re-registered, 
					await line.call('sip:' + String(parseInt(h.extension) + 100) + '@' + SIP_SERVER);
				}
			}
			await line.connect();
			await line.register()
		});
	}

	onAnswer = async (line) => {
		// console.log('request answer line', line, this.state.handset.extension)

		if (!line.connected) {
			return;
		}

		if (this.state.handset.extension > 5000 && line.readyState < CallerReadyState.SCREENED) {
			if (!await this.showConfirmationDialog('This call has not been screened! Are you sure you want to answer it straight to air?')) {
				return;
			}
		}

		this.webSocket.send(JSON.stringify({
			type: 'answer',
			line: line.extension,
			destination: this.state.handset.extension
		}))
	}

	showConfirmationDialog = (message) => {
		return new Promise(resolve => {
			this.setState({
				dialog: 'yn',
				message
			})
			this.dialogPromise = resolve;
		})
	}

	setHandset = (handset) => {
		this.setState({ handset })
		localStorage.setItem('last-handset', handset.extension)
	}

	onBlockNumber = (line) => {
		this.webSocket.send(JSON.stringify({
			type: 'block',
			line: line.extension
		}))
	}

	unblockNumber = (number) => {
		this.webSocket.send(JSON.stringify({
			type: 'unblock',
			number
		}))
	}

	onParkCall = (line) => {
		this.webSocket.send(JSON.stringify({
			type: 'park',
			line: line.extension,
			destination: line.routed_to
		}))
	}

	onDumpCall = (line) => {
		this.webSocket.send(JSON.stringify({
			type: 'dump',
			line: line.extension
		}))
	}

	_audioSinks = {}

	_setAudioReference = (lineId, ref) => {
		let config = this.state.config[lineId]

		// console.log('got sink config', config, ref)

		this._audioSinks[lineId] = ref;

		if (ref) {
			ref.setSinkId(config.outputDevice)
		}
	}

	renderDialog () {
		if (!this.state.dialog) {
			return;
		}

		return (
			<Dialog
				hidden={ false }
				onDismiss={ this._closeDialog.bind(this, undefined) }
			>
				{ this.state.message }
				{ 
					this.state.dialog == 'yn' ? <DialogFooter>
						<PrimaryButton onClick={ this._closeDialog.bind(this, true) } text="Yes" />
						<DefaultButton onClick={ this._closeDialog.bind(this, false) } text="No" />
					</DialogFooter> : <DialogFooter>
						<PrimaryButton onClick={ this._closeDialog.bind(this, true) } text="Okay" />
					</DialogFooter>
				}
			</Dialog>
		)
	}

	_closeDialog = (value) => {
		if (this.dialogPromise) {
			this.dialogPromise(value)
		}
		this.setState({
			dialog: null
		})
	}

	render () {
		return (
			<context.Provider value={ this.state }>
				<>
					{ this.props.children }
					{ this.renderDialog() }
					<div className={ this.styles.audio }>
						{
							this.state.handsets.filter(h => this.isLocal(h.extension)).map(h => 
								<audio ref={ this._setAudioReference.bind(this, h.extension) } key={ h.extension } />
							)
						}
					</div>
				</>
			</context.Provider>
		)
	}
}