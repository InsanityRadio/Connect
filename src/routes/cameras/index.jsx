import React from 'react';
import { withRouter } from 'react-router'
import { NavLink } from 'react-router-dom'
import { Text } from '@fluentui/react'
import Nav from '../../nav';

import './index.css';

class Cameras extends React.Component {
	state = {
		autopilot: false,
		autobreak: false,
		prev: '',
		pgm: ''
	}

	componentDidMount () {
		this.connect()
	}

	componentWillUnmount () {
		this.dead = true;
	}

	connect () {
		if (this.ws) this.ws.close();
		// TODO, fix this freaking auto
		// too little time to do it right now
		this.ws = new WebSocket(window.origin.replace('http', 'ws') + '/cameras_backend?auth=' + escape(window.localStorage.getItem('ns:jwt')));
		this.ws.onmessage = (e) => {
			var m = JSON.parse(e.data);
			switch (m.c) {
				case 'a':
					return this.setState({ autopilot: m.d })
				case 'a2':
					return this.setState({ autobreak: m.d })
				case 'pgm':
					return this.setState({ pgm: m.d })
				case 'prev':
					return this.setState({ prev: m.d })
				break;
			}
		}

		this.ws.onclose = () => {
			if (!this.dead)
			this.connect();
		};
	}

	_setAutopilot = (event) => {
		let value = event.target.checked;
		this.ws.send(JSON.stringify({ c: 'a', d: !!value }));
	}

	_setAutobreak = (event) => {
		let value = event.target.checked;
		this.ws.send(JSON.stringify({ c: 'a2', d: !!value }));
	}

	getProps (camera) {
		let className = "button mix"

		if (this.state.pgm == camera) {
			className += " onair";
		}

		if (this.state.prev == camera) {
			className += " preview";
		}

		return { className, onClick: this._setCamera.bind(this, camera) };
	}

	_setCamera = (camera, event) => {
		if (this.state.pgm == camera || this.state.autopilot) {
			return;
		}

		if (this.state.prev == camera || event.shift) {
			this.ws.send(JSON.stringify({ c: 'pgm', d: camera }));
		} else {
			this.ws.send(JSON.stringify({ c: 'prev', d: camera }));
		}
	}

	render () {
		return <>
			<div className={ Nav.styles.root }>
				<div className={ Nav.styles.nav }>
					<div className={ Nav.styles.menu }>
						<Text>
							<NavLink exact to="/cameras" className={ Nav.styles.navLink } activeClassName={ Nav.styles.activeNavLink }>
								Live
							</NavLink>

							<NavLink to="/cameras/download" className={ Nav.styles.navLink } activeClassName={ Nav.styles.activeNavLink }>
								Download Video
							</NavLink>
						</Text>
					</div>
				</div>
			</div>
			<div className={ "camera-container " + (this.state.autopilot ? "mode-auto" : "") }>
				<div className="auto">
					<input id="autopilot" checked={ this.state.autopilot } onChange={ this._setAutopilot } type="checkbox" className="toggle toggle-round-flat" />
					<label htmlFor="autopilot"><span></span></label>
				</div>

				<div className="auto2">
					<input id="autobreak" checked={ this.state.autobreak } onChange={ this._setAutobreak } type="checkbox" className="toggle toggle-round-flat" />
					<label htmlFor="autobreak"><span></span></label>
				</div>

				<div className="container">

					<div className="row">
						<button {...this.getProps("Wide")}>
							1. Wide Angle
						</button>

						<button {...this.getProps("Pres")}>
							2. Presenter
						</button>

						<button {...this.getProps("Gst")}>
							3. Guest
						</button>
					</div>

					<div className="row">
						<button {...this.getProps("MP1")}>
							4. Logo / Slate
						</button>

						<button {...this.getProps("VT1")}>
							5. Video Tape
						</button>

						<button {...this.getProps("Spr1")}>
							6. Spare
						</button>
					</div>

				</div>
			</div>
		</>
	}
}

export default Cameras;