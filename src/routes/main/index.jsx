import React from 'react';
import { withRouter } from 'react-router'

class Main extends React.Component {
	componentDidMount () {
		this.props.history.replace('/texts');
	}

	render () {
		return "";
	}
}

export default withRouter(Main);