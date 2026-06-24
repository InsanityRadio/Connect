import React, { Component } from 'react';
import * as Default from './Default';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

class Post extends Default.Post {
	renderHandle () {
		return (
			<span>
				<span className="post-header-handle">{ this.props.fields.user.display }</span>
				&nbsp;&nbsp;
				(<a href={ 'tel:+' + this.props.fields.user.handle } target="_blank">
					{ this.renderIcon() }
					{ '+' + this.safePhone(this.props.fields.user.handle) }
				</a>)
			</span>
		);
	}

	renderIcon () {
		return null;
	}
}

export { Post };
export default Post;