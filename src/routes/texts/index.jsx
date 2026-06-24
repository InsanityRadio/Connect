import React from 'react';

import Column from './components/ui/Column';
import Container from './components/ui/Container'; 
import { TimelineProvider, TimelineRender, TimelineConsumer } from './source/Provider';

import './index.css';

export default class Texts extends React.Component {
	state = {}

	renderDialog () {
		switch (this.state.dialog) {
			case '':
			default:
				return null;

			case 'handle':
				let Handle = this.state.dialogProps?.[0];
				return <Handle onClose={ this._closeDialog } user={ this.state.dialogProps[1] } />;
		}
	}

	componentDidMount () {
		if (this.state.setSite) {
			this.state.setSite(this.props.sites[0]._id)
		}
	}

	componentDidUpdate (prevProps, prevState) {
		if (!prevState.site && this.state.setSite) {
			this.componentDidMount()
		}
	}

	_onDialog (dialog, ...args) {
		this.setState({
			dialog,
			dialogProps: args
		})
	}

	_closeDialog = () => {
		this.setState({
			dialog: null,
			dialogProps: null
		})
	}

	render () {
		return <>
			<TimelineConsumer>
				{ (state) => (state.authenticated != this.state.authenticated || state.timeline != this.state.timeline)
					? this.setState(state) : null }
			</TimelineConsumer>
			<Container>
				<TimelineRender onDialog={ this._onDialog.bind(this) } />
				{ this.renderDialog() }
			</Container>
		</>
	}
}
