import React, { Component } from 'react';
import { IconButton } from '@fluentui/react';
import * as Default from './Default';

class Handle extends Default.Handle {

	handle () {
		return this.props.user.display;
	}

	username () {
		return '@' + this.props.user.handle;
	}

	bio () {
		return "";
	}

	photo () {
		return this.props.user.profileImage;
	}

	renderBio () {
		return null;
	}

	render () {
		return super.render();
	}

}

// i don't care if i inherit in react it's valid code ( ͡° ͜ʖ ͡°)

class Post extends Default.Post {

	openUser (event) {
		event && event.preventDefault();
		event && event.stopPropagation();

		this.props.onDialog('handle', Handle, this.props.fields.user);
	}

	renderHandle () {
		return (
			<span>
				<span className="post-header-handle">{ this.props.fields.user.display }</span>
				&nbsp;&nbsp;
				(<a href={ 'https://twitter.com/' + this.props.fields.user.handle } onClick={ this.openUser.bind(this) } target="_blank">
					{ '@' + this.props.fields.user.handle }
				</a>)
			</span>
		);
	}

	renderDP () {
		return <img src={ this.props.fields._user.profileImage } />
	}

	renderBody () {
		let body = this.props.fields.body;

		let indices = this.props.fields._raw.entities.user_mentions;
		indices.sort((a, b) => b.indices[0] - a.indices[0])

		indices.forEach((indice) => {
			body = body.substring(0, indice.indices[0]) +
				'<a href="https://twitter.com/' + indice.screen_name + '" target="_blank">' +
				body.substring(indice.indices[0], indice.indices[1]) +
				'</a>' +
				body.substring(indice.indices[1]);
		})

		return (
			<div className="post-body-twitter-div">
				<div dangerouslySetInnerHTML={{ __html: body }} />
				<div className="post-body-twitter-controls">
					<IconButton iconProps={{ iconName: 'RepeatAll' }} className="twitter-btn twitter-rt" />
					<IconButton iconProps={{ iconName: 'Heart' }} className="twitter-btn twitter-like" />
				</div>
			</div>
		);
	}
}


export { Post, Handle };
export default Post;