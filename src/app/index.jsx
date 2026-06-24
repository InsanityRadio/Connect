import React from 'react';
import { Customizer, Spinner, mergeStyleSets } from '@fluentui/react';
import { Switch, Route } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import HTML5Backend from 'react-dnd-html5-backend';

import theme from './theme';

import Nav from '../nav';

import Login from '../login';
import Main from '../routes/main';
import Texts from '../routes/texts';
import Calls from '../routes/calls';
import VideoDownload from '../routes/cameras/download';
import Cameras from '../routes/cameras';
import { TimelineProvider } from '../routes/texts/source/Provider';
import { TelephonyProvider } from '../routes/calls/TelephonyProvider';

import apiFetch from '../apiFetch';

import './index.css';

export default class App extends React.Component {
	state = {
		loading: true,
		token: null
	}

	constructor (props) {
		super(props)
		this.styles = mergeStyleSets({
			loading: {
				height: '100%',
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center'
			},
			root: {
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
			},
		});
	}

	async componentDidMount () {
		const token = window.localStorage.getItem('ns:jwt');

		if (!token) {
			return this.setState({
				loading: false,
			})
		}

		try {
			let sites = await apiFetch('/sites/').then((s) => s.json());

			if (sites.message) {
				throw new Error("not logged in");
			}

			this.setState({
				sites,
				token,
				loading: false
			})
		} catch (e) {
			this.setState({
				loading: false,
				token: null
			})
		}
	}

	render () {
		return (
			<Customizer {...theme}>
				{
					this.renderBody()
				}
			</Customizer>
		);
	}

	_onAuth = () => {
		this.setState({
			loading: true
		})

		this.componentDidMount()
	}

	renderBody () {
		if (this.state.loading) {
			return (
				<div className={ this.styles.loading }>
					<Spinner />
				</div>
			)
		}

		if (!this.state.token) {
			return (
				<div className={ this.styles.loading }>
					<Login onLogin={ () => this.componentDidMount() } />
				</div>
			)
		}

		return (
			<DndProvider backend={HTML5Backend}>
				<div className={ this.styles.root }>
					<Nav />
					<TimelineProvider onAuth={ this._onAuth }>
						<TelephonyProvider onAuth={ this._onAuth }>
							<Switch>
								<Route path="/texts" render={ (props) => <Texts sites={ this.state.sites } /> } />
								<Route path="/calls" render={ (props) => <Calls /> } />
								<Route path="/cameras/download" render={ (props) => <VideoDownload /> } />
								<Route path="/cameras" render={ (props) => <Cameras /> } />

								<Route path="/" exact render={ (props) => <Main /> } />
							</Switch>
						</TelephonyProvider>
					</TimelineProvider>
				</div>
			</DndProvider>
		)
	}
}