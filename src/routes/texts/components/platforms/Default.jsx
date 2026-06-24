import React, { Component } from 'react';
import { Modal } from '@fluentui/react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

class Post extends React.PureComponent {
	renderBody () {
		return this.props.fields.body;
	}

	render () {
		let style = {
			flex: '1'
		};

		let classes = ['post'];
		this.props.fields.highlighted && classes.push('highlighted');
		this.props.fields.pinned && classes.push('pinned');

		return this.props.connectDragSource(
			<div style={ style } className={ ['post-' + this.props.fields.uuid] }>
				<div className={ classes.join(' ') }>
					<div className="post-tools">
						{ /* <button className="post-tools-highlight" title="Highlight" onClick={ this.props.onHighlight && this.props.onHighlight.bind(this, this.props.fields) }>
							<FontAwesomeIcon icon={['fas', 'highlighter']} size='xs' />
						</button>
						<button className="post-tools-pin" title="Pin Message" onClick={ this.props.onPin && this.props.onPin.bind(this, this.props.fields) }>
							<FontAwesomeIcon icon={['fas', 'level-up-alt']} size='xs' />
						</button> */ }
						<button title="Hide Message" onClick={ this.props.context.onHide && this.props.context.onHide.bind(this, this.props.fields) }>
							<FontAwesomeIcon icon={['fas', 'times-circle']} size='xs' />
						</button>
						<button title="Block User" onClick={ this.props.onBlock && this.props.onBlock.bind(this, this.props.fields) }>
							<FontAwesomeIcon icon={['fas', 'ban']} size='xs' />
						</button>
					</div>
					<div className="post-header">
						{ this.renderHandle() }

						&nbsp; &nbsp;
						{ this.renderTime() }
					</div>

					<div className="post-profile-img">
						{ this.renderDP() }
					</div>

					<div className="post-body">
						<span className="post-body-text">{ this.renderBody() }</span>
						<div className="post-media">
							{ this.renderAttachments ? this.renderAttachments() : this.props.fields.attatchments && this.props.fields.attatchments.slice(0, 1).map((a) => (
								<a href={ a } target="_blank"><img className="post-attachment" src={ a } /></a>
							))}
						</div>
					</div>
				</div>
			</div>
		);
	}

	safePhone (number) {
		return number.substr(0, 4) /* dial code */ + Array(number.length - 7).fill('X').join('') + number.substr(number.length - 3);
		return number;
	}

	renderDP () {
		return <div className="no-img" />;
	}

	renderTime () {
		let date = new Date(this.props.fields.date);

		if (date.toISOString().slice(0, 10) == new Date().toISOString().slice(0, 10)) {
			return date.toLocaleString(navigator.language, { hour: '2-digit', minute: '2-digit' }).replace(',', '');
		}
		return date.toLocaleString(navigator.language, { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
	}
}

class Handle extends Component {

	handle () {
		return "John Smith";
	}

	username () {
		return "@username";
	}

	bio () {
		return "bio text";
	}

	photo () {
		return "https://index.hm/sm/jamie.png";
	}

	renderBio () {
		return null;
	}

	close () {
		this.props.onClose();
	}

	render () {
		return (
			<Modal isOpen={ true } onDismiss={ this.close.bind(this) }>
				<div className="handle-pop-over">
					<div className="handle-heading-container">
						<div className="handle-heading-photo">
							<img src={ this.photo() } alt="Profile Picture" />
						</div>
					</div>

					<div className="handle-bio-container">
						<p className="handle-display-text">{ this.handle() }</p>
						<p className="handle-user-text">{ this.username() }</p>
						<p className="handle-bio">{ this.bio() }</p>
						{ this.renderBio () }
					</div>
				</div>
			</Modal>
		);
	}
}

export { Post, Handle };
