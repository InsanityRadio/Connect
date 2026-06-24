import React from 'react';
import { Text, mergeStyleSets } from '@fluentui/react';
import { NavLink } from 'react-router-dom';

class Nav extends React.Component {
	constructor (props) {
		super(props)

		this.styles = Nav.styles;
	}
	render () {
		return <div className={ this.styles.root }>
			<div className={ this.styles.nav }>
				<img className={ this.styles.logo } src="/assets/logo.svg" />

				<Text variant="xLarge"><b>Connect</b></Text>

				<div className={ this.styles.menu }>
					<Text>
						<NavLink to="/texts" className={ this.styles.navLink } activeClassName={ this.styles.activeNavLink }>
							Texts
						</NavLink>

						<NavLink to="/calls" className={ this.styles.navLink } activeClassName={ this.styles.activeNavLink }>
							Calls
						</NavLink>

						<NavLink to="/cameras" className={ this.styles.navLink } activeClassName={ this.styles.activeNavLink }>
							Cameras
						</NavLink>
					</Text>
				</div>
			</div>
		</div>
	}
}

Nav.styles = mergeStyleSets({
	root: {
		display: 'flex',
		justifyContent: 'center',
		width: '100%',
		flex: '0 0 60px',
		borderBottom: '1px solid rgb(255, 118, 37)'
	},
	nav: {
		flex: '0 1 1140px',
		alignSelf: 'stretch',
		display: 'flex',
		alignItems: 'center',
		gap: '10px'
	},
	logo: {
		height: '50px',
	},

	menu: {
		display: 'flex',
		flex: 1,
		justifyContent: 'flex-end',
		alignSelf: 'stretch',
		'> span': {
			display: 'flex',
			alignSelf: 'stretch'
		}
	},

	navLink: {
		color: '#FFF',
		display: 'flex',
		fontSize: '18px',
		fontWeight: 'bold',
		alignItems: 'center',
		alignSelf: 'stretch',
		padding: '0 20px'
	},

	activeNavLink: {
		color: 'rgb(255, 118, 37)',
		background: 'rgba(0, 0, 0, 0.5)'
	}
})

export default Nav;