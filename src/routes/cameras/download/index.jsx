import React from 'react';
import { Text, Spinner, mergeStyleSets } from '@fluentui/react';

import Player from './playerjs/components/player';
import './playerjs/style/index.css';

import { NavLink } from 'react-router-dom'
import Nav from '../../../nav';


export default class VideoDownload extends React.Component {
	state = {
		loading: false
	}
	constructor (props) {
		super(props);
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

		this.state.playlist = [
			{
				id: 0,
				type: 'video',
				source: {
					href: '/cameras_playlist?auth=' + localStorage.getItem('ns:jwt'),
					live: true,
					loader: 'hls',
					rewind: {
						enable: true,
						duration: 600
					}
				}
			}
		]
	}

	componentDidMount () {
		// fetch the video chunks here 


	}

	componentWillUnmount () {
		clearInterval(this.timer)
	}

	_setPlayerRef = (ref) => {
		console.log('player ref', ref)

		if (!ref) {
			return;
		}

		this.timer = setInterval(function () {
			ref.state.target.source.rewind.duration = ref.state.driver.liveTotalTime
		}, 5000)
	}

	render () {
		if (this.state.loading) {
			return (
				<div className={ this.styles.loading }>
					<Spinner />
				</div>
			)
		}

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
			<div>

				<Player autoplay={ true } ref={ this._setPlayerRef } playlist={ this.state.playlist } />
			</div>
		</>
	}
}