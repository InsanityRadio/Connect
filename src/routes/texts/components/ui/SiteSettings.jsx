import React from 'react';
import { Text, Nav, Modal, IDragOptions, DefaultButton, PrimaryButton, IconButton, TextField } from 'office-ui-fabric-react/lib';

import fetchWithAuth from '../../fetchWithAuth';

export default class SiteSettings extends React.Component {

	state = {
		account: '+',
		accountObj: {},
		'new': {
			platform: 'twitter',

		},
		busy: false,
	}

	_close () {
		this.props.onClose();
	}

	renderChildTitle () {
		return <p className="top-text"><Text variant="large">{ this.state.account == '+' ? 'New Account' : this.state.accountObj.name }</Text></p>
	}

	_onChange (hive, key, event, value) {
		this.setState({
			[hive]: Object.assign({}, this.state[hive], { [key]: value })
		})
	}

	async onSave () {
		if (this.state.account == '+') {
			// create new account

			let data = await fetchWithAuth('/accounts/', {
				method: 'POST',
				body: (Object.assign({}, {
					platform: 'twitter',
					site: this.props.site,
				}, this.state['new']))
			}).then((a) => a.json())

			if (data.error) {
				return this.setState({
					error: data.error
				})
			}

			this._close();
		}
	}

	renderChild () {
		if (this.state.account == '+') {
			return (
				<div>
					<TextField label="Twitter Username" onChange={ this._onChange.bind(this, 'new', 'username') } value={ this.state['new'].username } disabled={ this.state.busy } />

					<TextField label="Access Token" onChange={ this._onChange.bind(this, 'new', 'credentials[access_token]') } value={ this.state['new']['credentials[access_token]'] } disabled={ this.state.busy } />
					<TextField label="Access Token Secret" onChange={ this._onChange.bind(this, 'new', 'credentials[access_token_secret]') } value={ this.state['new']['credentials[access_token_secret]'] } disabled={ this.state.busy } />
					<TextField label="Consumer Key" onChange={ this._onChange.bind(this, 'new', 'credentials[consumer_key]') } value={ this.state['new']['credentials[consumer_key]'] } disabled={ this.state.busy } />
					<TextField label="Consumer Key Secret" onChange={ this._onChange.bind(this, 'new', 'credentials[consumer_secret]') } value={ this.state['new']['credentials[consumer_secret]'] } disabled={ this.state.busy } />
				</div>
			);
		} else {

		}
	}

	renderBody () {

		let thisSite = this.props.sites.find((site) => site._id == this.props.site);
		if (!thisSite) thisSite = { accounts: [] }
		return (
			<div className="site-settings">
				<div className="site-settings-left">
					<p><Text variant="large">{ thisSite.name }</Text></p>
					<p><Text variant="medium">Accounts</Text></p>
					<Nav selectedKey={ this.state.account } groups={[
						{
							links: [
								{
									key: '+',
									name: 'New Account',
									icon: 'PeopleAdd'
								},
								... thisSite.accounts.map((acc) => ({
									key: acc._id,
									name: acc.username,
									icon: acc.platform.substr(0, 1).toUpperCase() + acc.platform.slice(0)
								}))
							]
						}
					]} />
				</div>
				<div className="site-settings-right">
					<div className="top-bar">
						<div className="top-right">
							<PrimaryButton text="Save" onClick={ this.onSave.bind(this) } />
							<IconButton iconProps={{ iconName: 'ChromeClose', style: { color: '#999' }}} onClick={ this._close.bind(this) } />
						</div>

						{ this.renderChildTitle() }
						
					</div>
					{ this.state.error && (<p ><Text style={{ color: '#C00', fontWeight: 'bold' }}>{ this.state.error }</Text></p>) }
					{ this.renderChild() }
				</div>
			</div>
		);
	}
	render () {
		return (
			<Modal
				isOpen={ this.props.open }
				onDismiss={ this._close.bind(this) }
				isBlocking={ true }
				className="modal-site-settings">
				{ this.renderBody() }
			</Modal>
		);
	}
}