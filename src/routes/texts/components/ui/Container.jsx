import React, { Component } from 'react';
import { mergeStyleSets } from '@fluentui/react'

export default class Container extends Component {
	constructor (props) {
		super(props)

		this.styles = mergeStyleSets({
			container: {
				display: 'flex',
				justifyContent: 'center'
			},
			innerContainer: {
				display: 'flex',
				flex: '0 1 1140px',
				overflow: 'hidden'
			}
		})
	}
	render () {
		return (
			<div className={ this.styles.container }>
				<div className={ this.styles.innerContainer }>
					{ this.props.children }
				</div>
			</div>
		);
	}
}
