import React, { Component } from 'react';
import { DropTarget } from 'react-dnd';

class Column extends Component {
	render () {
		return this.props.connectDropTarget(
			<div className={"post-column" + (this.props.isOver && this.props.canDrop ? ' post-column-drag' : '')}>
				<div className="post-column-heading">
					{ this.props.heading } {/*<a href="#" onClick={ this._onClickHeading.bind(this) }>(settings)</a>*/}
				</div>
				{ this.props.children }
			</div>
		);
	}

	_onClickHeading (event) {
		event.preventDefault();
		event.stopPropagation();

		// show the settings for this column here 

	}
}

const dropProps = {
	canDrop: (props, monitor) => {
		return props.id != undefined;
	},
	drop: (props) => {
		return { column: props.id }
	}
}

const dropMonitor = (connect, monitor) => ({
	connectDropTarget: connect.dropTarget(),
	isOver: monitor.isOver(),
	canDrop: monitor.canDrop(),
})

export default DropTarget('post', dropProps, dropMonitor)(Column);