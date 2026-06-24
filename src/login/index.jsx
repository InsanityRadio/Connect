import React from 'react';
import { Spinner, SpinnerSize, mergeStyleSets } from '@fluentui/react';

export default class Login extends React.Component {
	state = {
	}

	constructor (props) {
		super(props)

		this.styles = mergeStyleSets({
			container: {
				background: 'rgba(0, 0, 0, 0.3)',
				position: 'fixed',
				top: 0,
				left: 0,
				width: '100vw',
				height: '100vh',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			},
			box: {
				maxWidth: '500px',
				maxHeight: '550px',
				borderRadius: '10px',
				width: '100vw',
				height: '100vh',
				position: 'relative',
				background: '#FFF'
			},
			frame: {
				position: 'absolute',
				top: 0,
				left: 0,
				border: 'none',
				borderRadius: '10px',
				boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.2)',
				width: '100%',
				height: '100%',
				zIndex: 2
			},
			loader: {
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '100%',
				zIndex: 1
			}
		})
	}

	async componentWillMount () {
		let data = await fetch('/login/oauth/redirect').then((a) => a.json());

		if (data.uri) {
			this.setState({
				iframeSrc: data.uri
			})
		}
	}

	onIframeLoad (event) {
		if (!event.target.contentDocument) {
			// We can't access the iframe yet
			return;
		}

		let data = event.target.contentDocument.body.textContent;

		if (data.indexOf('{') == 0 && data.lastIndexOf('}') == data.length - 1) {
			event.target.contentDocument.body.style.display = 'none';
			data = JSON.parse(data);

			if (data.token) {
				window.localStorage.setItem('ns:jwt', data.token)
				window.localStorage.setItem('ns:session', JSON.stringify(data));

				this.props.onLogin && this.props.onLogin(data);
			}
		}
	}

	render () {
		return (
			<div className={ this.styles.container }>
				<div className={ this.styles.box }>
					<iframe className={ this.styles.frame } src={ this.state.iframeSrc } onLoad={ this.onIframeLoad.bind(this) } />
					<div className={ this.styles.loader }>
						<Spinner size={SpinnerSize.medium} />
					</div>
				</div>
			</div>
		);
	}
}