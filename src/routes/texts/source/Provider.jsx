import React from 'react';
import { DragSource } from 'react-dnd';
import { withRouter } from 'react-router-dom';

import DefaultPost from '../components/platforms/Default';
import Column from '../components/ui/Column';
import Timeline from './Timeline';

const { Consumer, Provider } = React.createContext();

const dragProps = {
	beginDrag: (props) => {
		return { post: props.fields }
	},
	endDrag: (props, monitor) => {
		const item = monitor.getItem()
		const dropResult = monitor.getDropResult()

		if (dropResult && props.context && props.context.addToColumn) {
			props.context.addToColumn(item.post._id, dropResult.column)
		}

	}
}

const dragMon = (connect, monitor) => ({
	connectDragSource: connect.dragSource(),
	isDragging: monitor.isDragging()
})

let TwitterPost = DragSource('post', dragProps, dragMon)(require('../components/platforms/Twitter').Post);
let WhatsAppPost = DragSource('post', dragProps, dragMon)(require('../components/platforms/WhatsApp').Post);
let SMSPost = DragSource('post', dragProps, dragMon)(require('../components/platforms/SMS').Post);

class TimelineProvider extends React.Component {

	state = {
		timeline: [],
		timelines: [],
		authenticated: true
	}

	componentWillMount () {
	}

	componentWillUnmount () {
		if (this.timeline) {
			this.timeline.disconnect()
		}
	}

	onLogin (data) {
		if (data.token) {
			window.localStorage.setItem('ns:jwt', data.token);
			window.localStorage.setItem('ns:session', JSON.stringify(data));
			this.setState({
				authenticated: true
			})
		} else {
			this.setState({
				authenticated: false
			})
		}
	}

	addToColumn (siteId, postId, columnId) {
		// console.log('add2', siteId, postId, columnId)
		return this.timeline.addToColumn(siteId, postId, columnId);
	}

	removeFromColumn (siteId, post) {
		return this.timeline.removeFromColumn(siteId, post._id, post._columnId);
	}

	setSite (siteID) {
		// sets the site ID and reloads the timeline
		if (siteID == this.siteID) {
			return;
		}

		this.siteID = siteID;
		this.timeline = new Timeline(siteID);
		this.timeline.onChange = () => {
			let timelines = this.timeline.columns.map((c) => ({
				column: c,
				timeline: this.timeline.reduce(c._id)
			}));

			// console.log('on change!', timelines, this.timeline.data)

			this.setState({
				timeline: this.timeline.reduce(),
				timelines
			})
		}

		this.timeline.onAuth = () => {
			this.props.onAuth();
		}

		this.timeline.connect();

		this.setState({
			timeline: this.timeline.reduce(null),
			timelines: []
		})
	}

	render () {
		const context = {
			setSite: this.setSite.bind(this),
			onLogin: this.onLogin.bind(this),
			authenticated: this.state.authenticated,
			addToColumn: this.addToColumn.bind(this, this.siteID),
			onHide: this.removeFromColumn.bind(this, this.siteID),
			timeline: this.state.timeline,
			timelines: this.state.timelines,
			siteID: this.siteID
		}
		return (
			<Provider value={ context }>
				{ this.props.children }
			</Provider>
		);
	}
}

TimelineProvider = withRouter(TimelineProvider)
export { TimelineProvider };

export const TimelineConsumer = ({ children }) => (
	<Consumer>
		{ context => children(context) }
	</Consumer>
);

export const withTimeline = (Comp) => (props) => (
	<Consumer>
		{ context => <Comp timeline={ context.timeline } context={ context } {...props} /> }
	</Consumer>
);


class TimelineRenderChild extends React.Component {

	constructor (props) {
		super(props)
		this.canPlayOnAir = localStorage.getItem('MCSETTINGS') && JSON.parse(localStorage.getItem('MCSETTINGS'))[5001]?.enabled;
	}

	onSettings (item, event) {
		//
	}	

	render () {
		for (var item of this.props.timeline) {
			if (!item.PostType) {
				switch (item.platform.split('/')[0]) {
					case 'twitter':
						item.PostType = TwitterPost;
						break;
					case 'whatsapp':
						item.PostType = WhatsAppPost;
						break;
					default:
					case 'sms':
						item.PostType = SMSPost;
						break;
				}
			}
		}

		for (var timelines of this.props.context.timelines) {
			for (var fields of timelines.timeline) {
				if (!fields.PostType) {
					switch (fields.platform.split('/')[0]) {
						case 'twitter':
							fields.PostType = TwitterPost;
							break;
						case 'whatsapp':
							fields.PostType = WhatsAppPost;
							break;
						default:
						case 'sms':
							fields.PostType = SMSPost;
							break;
					}
				}
			}
		}

		return [
			<Column key="incoming" id={ null } heading="Incoming">
				<div>
					{ this.props.timeline.map((fields) => <fields.PostType onDialog={ this.props.onDialog } fields={ fields } canPlayOnAir={ this.canPlayOnAir } context={ this.props.context } />) }
				</div>
			</Column>,
			...(this.props.context.timelines.map((c) => (
				<Column key={ c.column._id } id={ c.column._id } heading={ c.column.label } onSettings={ this.onSettings.bind(this, c) }>
					{ c.timeline.map((fields) => <fields.PostType onDialog={ this.props.onDialog } fields={ fields } canPlayOnAir={ this.canPlayOnAir } context={ this.props.context } />) }
				</Column>
			)))
		];
	}

}


export const TimelineRender = withTimeline(TimelineRenderChild);
